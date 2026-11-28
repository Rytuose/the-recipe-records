import { NotificationContext } from "@/app/_layout";
import ImageDisplay, { ImagePair } from "@/components/details/image-display";
import ButtonWrapper from "@/components/general/button-wrapper";
import Category from "@/components/general/category";
import { NOTIFICATION_ERROR } from "@/components/general/notification";
import SegmentedButton from "@/components/general/segmented-button";
import RecipeStepBuilder from "@/components/search-details/recipe-step-builder";
import { getColorScheme } from "@/constants/color-scheme";
import { DETAIL_HORIZONTAL_MARGIN } from "@/constants/constants";
import { MAIN_STYLE } from "@/constants/styles";
import { deleteRecipe, getRecipeById } from "@/db/recipe-db";
import { Recipe } from "@/recipe/recipe";
import { openLink } from "@/window-opener/link-opener";
import Feather from "@expo/vector-icons/Feather";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router, Stack, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useContext, useRef, useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";


export default function DetailScreen() {

  const notificationUpdate = useContext(NotificationContext);
  const {width} = useWindowDimensions();
  const recipeId = useLocalSearchParams().id;
  const [recipe, setRecipe] = useState<Recipe|null>(null);
  const [selectedServingIndex, setSelectedServingIndex] = useState<number>(1);
  const [multipliers, setMultipliers] = useState<number[]>([.5,1,2,1]);
  const servingOptions = useRef(["0.5x", "1x", "2x", "Custom"]);
  //const [images, setImages] = useState<(string | null)[]>([]) 
  const imagePairs = useRef<ImagePair[]>([]);

  const colorScheme = getColorScheme();

  // useEffect(() => {
  //   if(recipeId === undefined || !(typeof(recipeId) === "string")){
        
  //   }
  // }, [])  

  useFocusEffect(
    useCallback(() => {
      const getData = async () => {
        console.log("Update Start");

        //await new Promise((resolve) => setTimeout(resolve, 5000))
        
        if(recipeId === undefined || !(typeof(recipeId) === "string")){
          notificationUpdate("Couldn't find recipe", NOTIFICATION_ERROR)
          return
        }
        const queriedRecipe = await getRecipeById( Number.parseInt(recipeId));
        if(queriedRecipe === null){
          notificationUpdate("Couldn't find recipe", NOTIFICATION_ERROR);
          return;
        }
        setRecipe(queriedRecipe);
        imagePairs.current = queriedRecipe.images.map((value, index) => {
          return {
            image: value,
            path: queriedRecipe.imagePaths[index],
            key: index
          }
        })

        console.log("Update End");
        
      }
      getData();
    }, [])
  )

  console.log("Render");
  

  if(recipeId === undefined || !(typeof(recipeId) === "string")){
    return <></>
  }

  if(recipe === null){
    return <>
      <Stack.Screen options={{
        title: "", 
        headerTitleAlign:'center', 
        headerTitleStyle: style.title,
        headerTintColor: colorScheme.onPrimary,
        headerStyle:{
          backgroundColor: colorScheme.primary,
        }
      }}/> 
      <Text>Loading Recipe</Text>
    </>
  }

  const onEdit = () => {
    //router.navigate("/add/details");
    //router.push("/add/details");

    //Stringify recipe?
    //console.log(JSON.stringify(recipe));
    setRecipe(null);
    router.navigate({pathname: "/(tabs)/search/edit", params:{recipe: JSON.stringify(recipe)}})
  }

  const onDelete = async () => {
    try{
      await deleteRecipe(Number.parseInt(recipeId));
      router.navigate("/search");
    }
    catch(e){
      notificationUpdate("Error: " + e, NOTIFICATION_ERROR);
    }
  }

  const onCustomChange = (value:number)=>{
    let newMulitpliers = multipliers.map((val, index) => {
      if(index === multipliers.length - 1){
        return value;
      }
      return val;
    })
    setMultipliers(newMulitpliers);
  }

  const visitWebsite = async () => {
    console.log("opening link");

    if(URL.canParse(recipe.website)){
      let url = URL.parse(recipe.website);
      if (url?.protocol === "https:"){
        if (Platform.OS === 'web'){
          try{
            let result = await openLink(recipe.website);
            if (!result){
              notificationUpdate("Error opening website", NOTIFICATION_ERROR)
            }
          }
          catch(e){
            notificationUpdate("Error opening website", NOTIFICATION_ERROR)
          }
        }
      }
    }

  }

  let portion = multipliers[selectedServingIndex]; 

  let cookingTimeString = "Cooking Time: ";
  if (Math.trunc(recipe.cooking_time / 60)){
    cookingTimeString += Math.trunc(recipe.cooking_time / 60) + " hrs "
  }
  cookingTimeString += recipe.cooking_time%60 + " mins "

  let validUrl = URL.canParse(recipe.website);

  return (
    <>
      <Stack.Screen options={{
        title: recipe.name, 
        headerTitleAlign:'center', 
        headerTitleStyle: style.title,
        headerTintColor: colorScheme.onPrimary,
        headerStyle:{
          backgroundColor: colorScheme.primary,
        }
      }}/>
      <View style={MAIN_STYLE.scrollContainer}>
        <ScrollView 
        style = {{width: width}}
        contentContainerStyle={style.scrollView}>
          <View>
            {recipe.website.length > 0 && 
            <View style={{flexDirection:'row'}}>
              <Text style={[style.text, {marginRight: 0}]}>{`From: `}</Text>
              {!validUrl && <Text style={[style.text, {marginLeft: 0}]}>{recipe.website}</Text>}
              {validUrl && 
              <Pressable onPress={visitWebsite}>
                <Text style={style.websiteText}>{recipe.website}</Text>
              </Pressable>}
            </View>}
            {recipe.author.length > 0 && <Text style={style.text}>{`By: ${recipe.author}`}</Text>}
          </View>

          <View style={[style.row,{flexWrap: 'wrap'}]}>
            {recipe.categories.map((value) => {
              return <Category key={value} value={value} editable={false}/>
            })}
          </View>
          <ImageDisplay images={imagePairs.current} deletedImages={[]} setImages={() => {}} setDeletedImages={() => []} editable={false} nextIdValue={imagePairs.current.length}/>
          <View style={style.row}>
            <ButtonWrapper width={100} height={37} onPress={onEdit} backgroundColor={colorScheme.primary}>
              <Feather name='edit' size={20} color={colorScheme.onPrimary}/>
              <Text style={[style.buttonText,{color: colorScheme.onPrimary}]}>Edit</Text>
            </ButtonWrapper>
            <ButtonWrapper width={100} height = {37} onPress={onDelete} backgroundColor={colorScheme.tertiary}>
              <Ionicons name='trash-outline' size={22} color={colorScheme.onTertiary}/>
              <Text style={[style.buttonText,{color: colorScheme.onTertiary}]}>Delete</Text>
            </ButtonWrapper>
          </View>
          <View style={{marginHorizontal: DETAIL_HORIZONTAL_MARGIN}}>
            <SegmentedButton
              options={servingOptions.current} 
              selectedIndex={selectedServingIndex} 
              lastCustom={true}
              fallbackIndex={1}
              onIndexChange={setSelectedServingIndex}
              onCustomChange={onCustomChange}
            />
          </View>
          <Text style={style.text}>{cookingTimeString}</Text>
          <View style={style.section}>
            <Text style={style.subtitle}>Ingredients</Text>
            <RecipeStepBuilder recipeSteps={recipe.ingredients.map(val => val.toString(portion))}/>
          </View>
          <View style={style.section}>
            <Text style={style.subtitle}>Instructions</Text>
            <RecipeStepBuilder recipeSteps={recipe.instructions}/>
          </View>
        </ScrollView>
      </View>
    </>
  );
}

export const style = StyleSheet.create({
  title: {
    fontSize: 27,
    fontFamily: "Title",
    paddingHorizontal:10
  },
  subtitle:{
    fontSize: 32,
    fontFamily:"Subtitle"
  },
  text:{
    marginHorizontal: DETAIL_HORIZONTAL_MARGIN,
    fontSize: 15,
    fontFamily:"Body"
  },
  scrollView:{
    marginVertical: 10,
    gap: 15
  },
  section:{
    marginHorizontal: DETAIL_HORIZONTAL_MARGIN,
    gap: 15
  },
  row:{
    marginHorizontal: DETAIL_HORIZONTAL_MARGIN,
    flexDirection: 'row',
    gap: 10
  },
  buttonText:{
    fontSize: 15,
    fontFamily:"Body"
  },
  websiteText:{
    fontSize: 15,
    fontFamily:"Body",
    textDecorationLine: 'underline',
    color: '#0000FF'
  }

})
