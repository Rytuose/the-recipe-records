import { Ingredient } from '@/recipe/ingredient';
import { baselineToMeasurement, measurementToBaseline } from '@/recipe/measurement';
import { printSearchCriteria, Recipe, RecipeSearchCriteria, RecipeSummaryDetail } from '@/recipe/recipe';
import { invoke } from '@tauri-apps/api/core';
import { Platform } from 'react-native';
import { retrieveImages, storeImages } from './image-manager';
import * as MobileDatabase from './recipe-db-moblie';

type DBReturn = {
    id: number;
    name: string;
    website: string;
    cooking_time: number;
    author: string;
    images: string;
    ingredients: Ingredient[];
    instructions: string;
    categories: String[];
}

export async function initDatabase(){

    if (Platform.OS === 'web'){
        console.log("Web? Detected");
        try{
            await invoke('init_database_desktop');
            return;
        }
        catch(e){ console.log("Failed");}
    }

    await MobileDatabase.initDatabaseMobile(); 
}

export async function deleteDatabase(){
    
    if (Platform.OS === 'web'){
        try{
            await invoke('delete_database_desktop');
            return;
        }
        catch(e){}
    }

    await MobileDatabase.deleteDatabaseMobile();

}

export async function addRecipe(recipe:Recipe){
    
    if (Platform.OS === 'web'){
        try{
            let imagePaths = await storeImages(recipe.images, recipe.imagePaths, recipe.deletedImages)
            
            console.log("Image Paths Added for recipe id: " + recipe.id);
            console.log("Ingredients: " + recipe.ingredients);

            await invoke('add_recipe_desktop',
                {
                    recipeId: (Number.isNaN(recipe.id) || recipe.id === null)?-1:recipe.id,
                    recipeName: recipe.name,
                    website: recipe.website,
                    cookingTime: recipe.cooking_time,
                    dateUpdated: Date.now(),
                    author: recipe.author,
                    starred: recipe.starred?1:0,
                    instructions: JSON.stringify(recipe.instructions),
                    images: JSON.stringify(imagePaths),
                    ingredients: recipe.ingredients.map((value) => {
                        return {...value, 
                            minQuantity: measurementToBaseline(value.measurement, value.minQuantity),
                            maxQuantity: measurementToBaseline(value.measurement, value.maxQuantity),
                        }
                    }),
                    categories: recipe.categories
                }
            );

            console.log("Finished");
            
            return;
        }
        catch(e){
            console.log("Web Error " + e);
        }
    }

    await MobileDatabase.addRecipeMobile(recipe); 

}

export async function deleteRecipe(id:number){
    if (Platform.OS === 'web'){
        try{
            await invoke('delete_recipe_desktop', 
            {
                recipeId: id
            });
            return;
        }
        catch(e){}
    }

    await MobileDatabase.deleteRecipeMobile(id); 
}

export async function getRecipes(){
    if (Platform.OS === 'web'){
        try{
            let returnValue = await invoke<RecipeSummaryDetail[]>('get_recipes_desktop');
            
            for (let val of returnValue){
                let images = JSON.parse(val.images)
                if (images.length > 0){
                    let image = await retrieveImages([images[0]])
                    val.images = image[0]
                }
            }

            return returnValue;
        }
        catch(e){}
    }

    return await MobileDatabase.getRecipesMobile();
    
}

export async function queryRecipes(criteria:RecipeSearchCriteria){

    let newCriteria = {...criteria, ingredients: criteria.ingredients.filter((value) => {
        return (value.name.length > 0 && (!value.amountValid || !Number.isNaN(value.amount)))
    })}

    console.log("Query Recipe:");
    printSearchCriteria(criteria);

    console.log("Query Recipe Filtered:");
    printSearchCriteria(newCriteria);

    //TODO: log which ingredients weren't used to filter, maybe include positions?
    

    if (Platform.OS === 'web'){
        try{
            let returnValue = await invoke<RecipeSummaryDetail[]>('query_recipes_desktop', {
                criteria: newCriteria
            })

            for (let val of returnValue){
                let images = JSON.parse(val.images)
                if (images.length > 0){
                    let image = await retrieveImages([images[0]])
                    val.images = image[0]
                }
            }
            
            return returnValue;
        }
        catch(e){
            console.log("Error querying recipes " + e)
            return []
        }
    }

    await MobileDatabase.queryRecipesMobile(newCriteria);

    return [];

}

export async function getRecipeById(id:number){
    if (Platform.OS === 'web'){
        try{
            let returnValue = await invoke<DBReturn>('get_recipe_by_id_desktop',{
                recipeId: id
            });
            
            if (returnValue.id === -1){
                return null;
            }

            let recipe = new Recipe();

            recipe.id = returnValue.id;
            recipe.name = returnValue.name;
            recipe.website = returnValue.website;
            recipe.cooking_time = returnValue.cooking_time;
            recipe.author = returnValue.author;
            recipe.instructions = JSON.parse(returnValue.instructions);
            recipe.imagePaths = JSON.parse(returnValue.images);
            recipe.images = await retrieveImages(recipe.imagePaths);
            recipe.ingredients = [];
            recipe.categories = returnValue.categories.map(value => value.toString());
            
            console.log("Obtained categories " + recipe.categories);
            

            //retrieveImages(recipe.images)

            returnValue.ingredients.forEach((value) => {
                let ingredient = new Ingredient();

                ingredient.name = value.name;
                ingredient.minQuantity = baselineToMeasurement(value.measurement, value.minQuantity)
                ingredient.maxQuantity = baselineToMeasurement(value.measurement, value.maxQuantity)
                ingredient.quantityString = value.quantityString;
                ingredient.measurement = value.measurement;
                ingredient.unitType = value.unitType;
                
                recipe.ingredients.push(ingredient);
            })
            
            return recipe;
        }
        catch(e){}
    }

    return await MobileDatabase.getRecipeByIdMobile(id);
    
}

export async function starRecipe(id: number, starred: boolean){
    console.log("Starring " + id);
    if (Platform.OS === 'web'){
        try{
            await invoke('star_recipe_desktop', 
            {
                recipeId: id,
                starred: starred?1:0
            });
            return;
        }
        catch(e){}
    }

    await MobileDatabase.starRecipeMobile(id, starred);
    
}

export async function getCategoryRecommendations(str: string, categories: string[], count:number){
    if (Platform.OS === 'web'){
        try{
            let recommendations = await invoke<string[]>('get_category_recommendations', 
            {
                str: str,
                currentCategories: categories,
                count: count
            });
            console.log(recommendations.toString());
            
            return recommendations;
        }
        catch(e){}
    }

    return await MobileDatabase.getCategoryRecommendationsMobile(str, categories, count)
}

export async function getAllCategories(){
    if (Platform.OS === 'web'){
        try{
            let categories = await invoke<string[]>('get_all_categories');
            return categories;
        }
        catch(e){}
    }
    return await MobileDatabase.getAllCategoriesMobile();
}

