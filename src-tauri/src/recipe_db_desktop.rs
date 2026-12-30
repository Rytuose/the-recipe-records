use rusqlite::params_from_iter;
use rusqlite::{Connection};
use serde::Serialize;
use std::collections::HashSet;
use std::sync::Mutex;
use std::sync::LazyLock;

const DATABASE_NAME:&str = "the-recipe-records.db";

#[derive(serde::Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
#[derive(Debug)]
pub struct Ingredient{
  name: String,
  min_quantity: f32,
  max_quantity: f32,
  quantity_string: String,
  measurement: String,
  unit_type: String
}

#[derive(serde::Deserialize, Serialize)]
pub struct RecipeSummaryDetail{
  id: i32,
  name: String,
  cooking_time: i32,
  starred: bool,
  images: String
}

#[derive(serde::Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct IngredientSearchCriteria{
  name: String,
  amount_valid: bool,
  amount: i32,
  amount_comparator: String,
  amount_display_unit: String
}

#[derive(serde::Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct RecipeSearchCriteria{
  name: String,
  starred_valid: bool,
  starred: bool,
  time: i32,
  time_comparator: String,
  time_display_unit: String,
  display_amount: i32,
  categories: Vec<String>,
  ingredients: Vec<IngredientSearchCriteria>
}

#[derive(serde::Deserialize, Serialize)]
pub struct Recipe{
  id: i32,
  name: String,
  website: String,
  cooking_time: i32,
  author: String,
  instructions: String,
  images: String,
  ingredients: Vec<Ingredient>,
  categories: Vec<String>
}

//let mut db;
static DB:LazyLock<Mutex<Connection>> = LazyLock::new(|| {
  let connection = Connection::open(DATABASE_NAME).expect("Issue opening database");
  return Mutex::new(connection);
});

#[tauri::command]
pub fn init_database_desktop() {
  println!("InitDatabaseDesktop");
  let db = DB.lock().unwrap();
  let _ = (*db).execute_batch("
        PRAGMA foreign_keys = ON; 

        CREATE TABLE IF NOT EXISTS categories ( 
            category_name TEXT PRIMARY KEY 
        );

        CREATE TABLE IF NOT EXISTS recipes ( 
            recipe_id INTEGER PRIMARY KEY, 
            recipe_name TEXT,
            website TEXT, 
            cooking_time INTEGER,
            author TEXT, 
            date_updated INTEGER,
            starred BOOLEAN, 
            instructions TEXT, 
            images TEXT 
        );

        CREATE TABLE IF NOT EXISTS ingredients ( 
            ingredient_name TEXT PRIMARY KEY 
        );

        CREATE TABLE IF NOT EXISTS recipe_categories ( 
            category_name TEXT, 
            recipe_id INTEGER, 
            PRIMARY KEY (category_name, recipe_id),
            FOREIGN KEY (category_name) REFERENCES categories(category_name) ON DELETE CASCADE,
            FOREIGN KEY (recipe_id) REFERENCES recipes(recipe_id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS recipe_ingredients ( 
            ingredient_name TEXT, 
            recipe_id INTEGER, 
            min_amount REAL,
            max_amount REAL, 
            quantity_string TEXT,
            display_unit TEXT, 
            unit_type TEXT,
            position INTEGER,
            PRIMARY KEY (recipe_id, position), 
            FOREIGN KEY (ingredient_name) REFERENCES ingredients(ingredient_name) ON DELETE NO ACTION, 
            FOREIGN KEY (recipe_id) REFERENCES recipes(recipe_id) ON DELETE CASCADE
        );

        CREATE INDEX IF NOT EXISTS recipe_summary_index ON recipes(date_updated);

    ").expect("Error creating db");
  println!("Success?")
  //db = Connection::open(DATABASE_NAME)
}

#[tauri::command]
pub fn delete_database_desktop() {
  println!("DeleteDatabaseDesktop");
  let _ = std::fs::remove_file(DATABASE_NAME);
}

#[tauri::command]
pub fn add_recipe_desktop(mut recipe_id: i64, recipe_name: String, website: String, cooking_time: i32, 
    date_updated: i64, author: String, starred:i32, instructions: String, images: String,
    ingredients: Vec<Ingredient>, categories: Vec<String>) {
  
  let mut db = DB.lock().unwrap();
  let transaction = (*db).transaction().unwrap();

  // New Recipe
  if recipe_id == -1 {
    let _ = transaction.execute("INSERT INTO recipes (recipe_name, website, cooking_time, date_updated, author, starred, instructions, images) 
        VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)", 
        [recipe_name, website, cooking_time.to_string(), date_updated.to_string(), author, starred.to_string(), instructions, images]);
    recipe_id = transaction.last_insert_rowid();
  }
  else{
    let _ = transaction.execute("UPDATE recipes
            SET recipe_name = ?1,
                cooking_time = ?2,
                date_updated = ?3,
                instructions = ?4,
                images = ?5,
                website = ?6,
                author = ?7
            WHERE recipe_id = ?8", 
            [recipe_name, cooking_time.to_string(),date_updated.to_string(), instructions, images, website, author, recipe_id.to_string()]).unwrap();
    
    let _ = transaction.execute("
      DELETE 
      FROM recipe_ingredients
      WHERE recipe_id = ?1 AND position >= ?2", 
      [recipe_id, ingredients.len().try_into().unwrap()]);
  }

  let mut count = 0;  

  {
    let mut ingredient_insert = (transaction).prepare("INSERT OR IGNORE INTO ingredients VALUES (?1)").unwrap();
    let mut recipe_ingredient_insert = (transaction).prepare("
      INSERT OR REPLACE INTO recipe_ingredients VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)
    ").unwrap();

    println!("Ingredients: ");
    for ingr in &ingredients{
      println!("{:?}", ingr);
      let _ = ingredient_insert.execute([ingr.name.clone()]).unwrap();
      let _ = recipe_ingredient_insert.execute([ingr.name.clone(), recipe_id.to_string(), ingr.min_quantity.to_string(),
       ingr.max_quantity.to_string(), ingr.quantity_string.clone(), ingr.measurement.clone(), ingr.unit_type.clone(), count.to_string()]).unwrap();

      count += 1;
    }
  }

  {
    println!("Start to add categories");
    let mut existing_categories = (transaction).prepare("
      SELECT R.category_name 
      FROM recipe_categories R 
      WHERE R.recipe_id == ?1").unwrap();
    let mut category_insert = (transaction).prepare("
      INSERT OR IGNORE INTO categories 
      VALUES (?1)").unwrap();
    let mut recipe_category_insert = (transaction).prepare("
      INSERT OR IGNORE INTO recipe_categories 
      VALUES (?1, ?2)").unwrap();
    let mut recipe_category_delete = (transaction).prepare("
      DELETE 
      FROM recipe_categories 
      WHERE category_name = ?1 AND recipe_id = ?2").unwrap();
    let mut delete_unused_categories = (transaction).prepare("
      DELETE
      FROM categories
      WHERE NOT EXISTS (
        SELECT *
        FROM recipe_categories RC
        WHERE RC.category_name = categories.category_name
      )
    ").unwrap();
    

    println!("Statements prepared");

    let result = existing_categories.query_map([recipe_id], |row| {
      row.get::<_, String>(0)
    }).unwrap();


    let mut existing_categories:Vec<(String, bool)> = Vec::new();
    println!("Existing Categories" );
    for category in result {
      let category_name = category.unwrap();
      println!("{}", category_name);
      existing_categories.push((category_name, false));
    }
    println!("End of existing categories");

    for category in categories{
      let exists = existing_categories.iter().position(|x| x.0 == category);
      let index = exists.unwrap_or(existing_categories.len());
      if index == existing_categories.len() {
        println!("{} is a new category", category);
        let _ = category_insert.execute([category.clone()]).unwrap();
        let _ = recipe_category_insert.execute([category.clone(), recipe_id.to_string()]).unwrap();
      }
      else{
        println!("{} already exists", category);
        existing_categories[index].1 = true;
      }
    }

    let mut delete = false;
    for category in existing_categories{
      if !category.1 {
        recipe_category_delete.execute([category.0.clone(), recipe_id.to_string()]).unwrap();
        delete = true;
      }
    }

    if delete{
      println!("Deleting unused categories");
      let _ = delete_unused_categories.execute([]).unwrap();
    }

  }

  let _ = transaction.commit();

  println!("Done");
}

#[tauri::command]
pub fn delete_recipe_desktop(recipe_id: i32) {
  println!("DeleteRecipeDesktop");
  let db = DB.lock().unwrap();
  let _ = (*db).execute("DELETE FROM recipes WHERE recipe_id = ?1", 
    [recipe_id]);

}

#[tauri::command]
pub fn get_recipes_desktop() -> Vec<RecipeSummaryDetail> {
  println!("getRecipesDesktop");

  let db = DB.lock().unwrap();

  let mut query = (*db).prepare("SELECT R.recipe_id, R.recipe_name, R.cooking_time, R.starred, R.images
        FROM recipes R
        ORDER BY R.date_updated DESC
        LIMIT 20").unwrap();
  
  let result = query.query_map([], |row| {
    Ok(RecipeSummaryDetail  { 
      id: row.get(0)?, 
      name: row.get(1)?, 
      cooking_time: row.get(2)?, 
      starred: row.get(3)?,
      images: row.get(4)?})
  }).unwrap();

  let mut summaries:Vec<RecipeSummaryDetail> = Vec::new();

  for summary in result{
    let recipe_summary = summary.unwrap();
    summaries.push(recipe_summary);
  }

  return summaries;
}

#[tauri::command]
pub fn query_recipes_desktop(criteria: RecipeSearchCriteria) -> Vec<RecipeSummaryDetail>{
  println!("query recipes desktop with categories {:?}", criteria.categories);

  let mut fetch_query = String::from("SELECT R.recipe_id, R.recipe_name, R.cooking_time, R.starred, R.images
        FROM recipes R
         ");

  let mut count_query = String::from("SELECT COUNT(*)
        FROM recipes R
         ");

  let mut query = String::from("");

  let mut where_clause = "WHERE ";
  let mut params: Vec<String> = Vec::new();

  if criteria.name != "" {
    params.push(format!("%{}%", criteria.name)); //Percent as wildcard
    query.push_str(&(format!("{} R.recipe_name LIKE ?{}", where_clause, params.len().to_string())));
    where_clause = " AND ";
  }

  if criteria.starred_valid {
    println!("Starred? {}", criteria.starred);
    query.push_str(&(format!("{} R.starred = {}", where_clause, if criteria.starred {"1"} else {"0"})));
    where_clause = " AND ";
  }

  if criteria.time_comparator != ""{
    println!("Comparator {} {}", criteria.time_comparator, criteria.time);
    params.push(criteria.time.to_string());
    query.push_str(&(format!("{} R.cooking_time {} ?{}", where_clause, criteria.time_comparator, params.len().to_string())));
    where_clause = " AND ";
  }

  for category in criteria.categories {
    println!("Category {}", category);
    params.push(category);
    query.push_str(&(format!("{} R.recipe_id IN (
      SELECT RC.recipe_id 
      FROM recipe_categories RC 
      WHERE RC.category_name = ?{})", where_clause, params.len().to_string())));
    where_clause = " AND ";
  }

  for ingr in criteria.ingredients{
    println!("{} {} {} {}", ingr.name, ingr.amount_comparator, ingr.amount, ingr.amount_display_unit);
    params.push(format!("%{}%", ingr.name));
    query.push_str(&(format!("{} R.recipe_id IN (
      SELECT RI.recipe_id
      FROM recipe_ingredients RI
      WHERE RI.ingredient_name LIKE ?{})", where_clause, params.len().to_string())));
    where_clause = "AND";
  }

  count_query.push_str(&query);
  fetch_query.push_str(&query);

  println!("{}", count_query);
  println!("{}", params.join(","));

  let db = DB.lock().unwrap();

  let mut query_count = (*db).prepare(&count_query).unwrap();
  // let count_result = query_count.query_row(params_from_iter(params.iter()), 
  // |row| row.get<_:i32>(0)?
  // )?;
  let count_result = query_count.query_row(params_from_iter(params.iter()), |row| row.get::<_, i32>(0)).unwrap();

  println!("Found {} matches ", count_result);

  params.push(criteria.display_amount.to_string());
  fetch_query.push_str(&(format!("
   ORDER BY R.date_updated DESC
        LIMIT ?{}", params.len().to_string())));

  println!("{}", fetch_query);
  println!("{}", params.join(","));

  let mut query_recipes = (*db).prepare(&fetch_query).unwrap();

  let result = query_recipes.query_map(params_from_iter(params.iter()), |row| {
    Ok(RecipeSummaryDetail  { 
      id: row.get(0)?, 
      name: row.get(1)?, 
      cooking_time: row.get(2)?, 
      starred: row.get(3)?,
      images: row.get(4)?})
  }).unwrap();

  let mut summaries:Vec<RecipeSummaryDetail> = Vec::new();

  for summary in result{
    let recipe_summary = summary.unwrap();
    summaries.push(recipe_summary);
  }

  if count_result > criteria.display_amount{
    println!("Overflow");
    summaries.push(RecipeSummaryDetail{ 
      id: -1, 
      name: "".to_string(), 
      cooking_time: 0, 
      starred: false, 
      images: "[]".to_string() });
  }


  //https://docs.rs/rusqlite/latest/rusqlite/struct.ParamsFromIter.html

  return summaries;
}

#[tauri::command]
pub fn get_recipe_by_id_desktop(recipe_id: i32) -> Recipe {
  println!("getRecipeByIdDesktop {}", recipe_id);

  let db = DB.lock().unwrap();

  let mut query = (*db).prepare("
    SELECT R.recipe_name, R.website, R.cooking_time, R.author, R.instructions, R.images
    FROM recipes R
    WHERE R.recipe_id = ?1").unwrap();

  let mut result = query.query_row([recipe_id], |row|{
    Ok(Recipe{
      id: recipe_id,
      name: row.get(0)?,
      website: row.get(1)?,
      cooking_time: row.get(2)?,
      author: row.get(3)?,
      instructions: row.get(4)?,
      images: row.get(5)?,
      ingredients: Vec::new(),
      categories: Vec::new()
    })
  }).unwrap_or(Recipe{
    id: -1, 
    name: "".to_string(), 
    website: "".to_string(), 
    cooking_time: 0, 
    author: "".to_string(), 
    instructions: "".to_string(), 
    images: "".to_string(),
    ingredients: Vec::new(),
    categories: Vec::new()});

  if result.id == -1 { 
    return result;
  }

  //println!("{} {} {} {}", result.id, result.name, result.instructions, result.images);

  let mut ingredient_query = (*db).prepare("
    SELECT R.ingredient_name, R.min_amount, R.max_amount, R.quantity_string, R.display_unit, R.unit_type
    FROM recipe_ingredients R
    WHERE R.recipe_id = $recipe_id
    ORDER BY R.position ASC").unwrap();
  
  let ingredient_result = ingredient_query.query_map([recipe_id], |row|{
    Ok(Ingredient{ 
      name: row.get(0)?, 
      min_quantity: row.get(1)?,
      max_quantity: row.get(2)?,
      quantity_string: row.get(3)?,
      measurement: row.get(4)?,
      unit_type: row.get(5)?
    })
  }).unwrap();

  for ingredient in ingredient_result{
    let ingr  = ingredient.unwrap();
    result.ingredients.push(ingr);
  }

  let mut category_query = (*db).prepare("SELECT R.category_name FROM recipe_categories R WHERE R.recipe_id == ?1").unwrap();

  let categories = category_query.query_map([recipe_id], |row| {
    row.get::<_, String>(0)
  }).unwrap();

  for category in categories {
    let category_name = category.unwrap();
    println!("{}", category_name);
    result.categories.push(category_name);
  }

  result.categories.sort();

  return result;


}

#[tauri::command]
pub fn star_recipe_desktop(recipe_id: i32, starred: i32) {
  println!("Star Recipe Desktop {} {}", recipe_id, starred);
  let db = DB.lock().unwrap();
  let _ = (*db).execute("UPDATE recipes SET starred = ?1 WHERE recipe_id = ?2", 
    [starred.to_string(), recipe_id.to_string()]);
}

#[tauri::command]
pub fn get_category_recommendations(str: String, current_categories: Vec<String>, count:usize ) -> Vec<String>{
  println!("Getting category recommendations for string {}", str);
  let db = DB.lock().unwrap();
  let mut query = (*db).prepare("
    SELECT C.category_name 
    FROM categories C
    WHERE C.category_name LIKE ?1
    ORDER BY C.category_name").unwrap();
  
  let categories = query.query_map([format!("{}%", str)], |row| {
      row.get::<_, String>(0)
    }).unwrap();
  
  let mut recommendations: Vec<String> = Vec::new();

  let mut set: HashSet<String> = HashSet::new();

  for category in current_categories{
    set.insert(category);
  }

  for category in categories{
    let category_name = category.unwrap_or(String::new());
    if !set.contains(&category_name){
      recommendations.push(category_name);
      if recommendations.len() == count {
        break;
      }
    }
  }

  println!("{:?}", recommendations);

  return recommendations;
}

#[tauri::command]
pub fn get_all_categories() -> Vec<String> {
  let db = DB.lock().unwrap();
  let mut query = (*db).prepare("
    SELECT C.category_name 
    FROM categories C
    ORDER BY C.category_name").unwrap();
  
  let categories = query.query_map([], |row| {
      row.get::<_, String>(0)
    }).unwrap();
  
  let mut list: Vec<String> = Vec::new();


  for category in categories{
    let category_name = category.unwrap_or(String::new());
    list.push(category_name);
  }

  println!("{:?}", list);

  return list;
}