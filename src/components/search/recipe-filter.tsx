import { getColorScheme } from "@/constants/color-scheme";
import { FILTER_TEXT_BORDER_RADIUS, FILTER_TEXT_HEIGHT, INITIAL_RECIPE_DISPLAY_COUNT } from "@/constants/constants";
import { MAIN_STYLE } from "@/constants/styles";
import { getAllCategories } from "@/db/recipe-db";
import { IngredientSearchCriteria, RecipeSearchCriteria } from "@/recipe/recipe";
import { Text, TextInput, useNativeState } from "@expo/ui";
import AntDesign from "@expo/vector-icons/AntDesign";
import Feather from "@expo/vector-icons/Feather";
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useCallback, useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import ButtonWrapper from "../general/button-wrapper";
import Dropdown from "../general/dropdown";
import IngredientFilterAmount from "./filter/ingredient-filter-amount";
import IngredientFilterMeasurement from "./filter/ingredient-filter-measurement";
import IngredientFilterName from "./filter/ingredient-filter-name";

type Props = {
    criteria: RecipeSearchCriteria
    close: () => void
    setCriteria: (recipes: RecipeSearchCriteria) => void
}

export default function RecipeFilter({criteria, close, setCriteria}:Props){

    const starredOptions = ["--", "Starred", "Not Starred"]
    const comparisonOptions = ["<", "≤", "=", "≥", ">"]
    const timeUnit = ["minutes", "hours"]   
    const [starred, setStarred] = useState<string>((criteria.starredValid)?(criteria.starred ? starredOptions[1]:starredOptions[2]):starredOptions[0]);
    const [cookingTimeComparison, setCookingTimeComparison] = useState<string>((criteria.timeComparator === "")?comparisonOptions[1]:((criteria.timeComparator === "<=")?comparisonOptions[1]: ((criteria.timeComparator === ">=")?comparisonOptions[3]:criteria.timeComparator)))
    const [cookingTimeUnit, setCookingTimeUnit] = useState<string>(criteria.timeDisplayUnit)
    const [category, setCategory] = useState<string[]>(criteria.categories)
    const ingredients = useNativeState<IngredientSearchCriteria[]>(criteria.ingredients)

    const cookingTimeLength = useNativeState<string>(criteria.timeComparator === "" ? "":(criteria.timeDisplayUnit === "minutes")?criteria.time.toString():(Math.round(criteria.time / 60)).toString())
    const [topDropdown,setTopDropdown] = useState<number>(-1);
    const [ingredientIndex, setIngredientIndex] = useState<number>(-1);
    const [categories, setCategories] = useState<string[]>([]);

    const colorScheme = getColorScheme();

    useEffect(
        useCallback(() => {
            const getCategories = async () => {
                let categories = await getAllCategories();
                setCategories(categories);
            };
            console.log("Filter Effect");
            getCategories();
        }, []), 
    [])

    const setFilter = () => {
        console.log("Set Filter");
        
        let cookingTime = Number.parseFloat(cookingTimeLength.value);
        let invalid = false;
        if(Number.isNaN(cookingTime)){
            invalid = true;
            cookingTime = 0;
        }

        if (cookingTimeUnit === 'hours'){
            cookingTime *= 60;
        }

        setCriteria({
            ...criteria,
            starredValid: starred !== "--",
            starred: starred === "Starred",
            time: cookingTime,
            timeComparator: (invalid)?"":((cookingTimeComparison === "≤") ? "<=" : (cookingTimeComparison === "≥") ? ">=" : cookingTimeComparison),
            timeDisplayUnit: (invalid)?"minutes":cookingTimeUnit,
            displayAmount: INITIAL_RECIPE_DISPLAY_COUNT,
            categories: category,
            ingredients: ingredients.value
        });
        close();
    }

    const resetFilter = () => {
        setStarred(starredOptions[0]);
        cookingTimeLength.value = ""
        setCookingTimeComparison(comparisonOptions[1]);
        setCookingTimeUnit(timeUnit[0])
        setCategory([])
        ingredients.value = []
    }

    const setIngredientComparator = useCallback(({label, pos}:{label:string, pos: number}) => {
        ingredients.value = ingredients.value.map((value, index)=>{
            if (index !== pos){
                return value
            }
            return {...value, amountComparator: label}
        })
    }, [ingredients])

    const toggleIngredientAmount = useCallback(({pos}:{pos:number}) => {
        ingredients.value = ingredients.value.map((value, index)=>{
            if (index !== pos){
                return value
            }
            return {...value, 
                amount: 0, 
                amountDisplayUnit: "",  
                amountComparator: comparisonOptions[1],
                amountValid: !value.amountValid}
        })
    }, [ingredients])

    const addIngredient = useCallback(() => {
        ingredients.value = [...ingredients.value, {
            id: crypto.randomUUID(),
            name: "", 
            amountValid: false,
            amount: 0, 
            amountComparator: comparisonOptions[1], 
            amountDisplayUnit: ""
        }]
    }, [ingredients])

    const deleteIngredient = useCallback(({pos}:{pos:number})=>{
        ingredients.value = ingredients.value.filter((value, index)=>{
            return index !== pos;
        })
    },[ingredients])

    const renderItem = useCallback(({index, ingredient, top}:{index: number, ingredient: IngredientSearchCriteria, top:boolean}) => {
        
        return <View key={ingredient.id} style={{gap: 7, minWidth: 200, zIndex:(top)?1:0}}>
            <View style={style.horizontalPair2}>
                <View style={{flex: 1}}>
                    <IngredientFilterName name={ingredient.name} pos={index} ingredients={ingredients}/>
                </View>

                <Pressable onPress={() => {toggleIngredientAmount({pos: index})}}>
                    {ingredient.amountValid && <MaterialCommunityIcons name="arrow-collapse-vertical" size={30} color="white" />}
                    {!ingredient.amountValid &&<MaterialCommunityIcons name="arrow-expand-vertical" size={30} color="white" />}
                </Pressable>

                <Pressable onPress={() => {deleteIngredient({pos: index})}}>
                    <Ionicons name='trash-outline' size={30} color='white'/>
                </Pressable>
            </View>

            {ingredient.amountValid && <View style={style.horizontalPair}>

                <View style={{width: 100}}>
                    <Dropdown
                        options={comparisonOptions}
                        selectorHeight={126}
                        dropdownHeight={FILTER_TEXT_HEIGHT}
                        label={ingredient.amountComparator}
                        setLabel={(label) => {setIngredientComparator({label: label, pos: index})}}
                        inverse={true}
                        borderRadius={FILTER_TEXT_BORDER_RADIUS}
                        minWidth={100}
                        onOpen={() => {
                            setTopDropdown(3);
                            setIngredientIndex(index);
                        }}/>
                </View>

                <View style={[style.horizontalPair2, {flex: 1}]}>
                    <IngredientFilterAmount amount={ingredient.amount} pos={index} ingredients={ingredients}/>
                </View>

                <View style={[style.horizontalPair2, {flex: 1}]}>
                    <IngredientFilterMeasurement measurement={ingredient.amountDisplayUnit} pos={index} ingredients={ingredients}/>
                </View>

            </View>}
        </View>
    }, [ingredients])
    

    return <View style={[style.view]}>
        <Text textStyle={style.title}>Recipe Filter</Text>
        <View style={[style.horizontalPair, {zIndex: (topDropdown == 0)? 1: 0}]}>
            <Text textStyle={style.section}>Cooking Time</Text>
            <View style={{width: 100}}>
                <Dropdown
                    options={comparisonOptions}
                    selectorHeight={126}
                    dropdownHeight={FILTER_TEXT_HEIGHT}
                    label={cookingTimeComparison}
                    setLabel={setCookingTimeComparison}
                    inverse={true}
                    borderRadius={FILTER_TEXT_BORDER_RADIUS}
                    minWidth={100}
                    onOpen={() => {setTopDropdown(0)}}/>
            </View>
            <TextInput 
                style={MAIN_STYLE.filterTextInput}
                textStyle={MAIN_STYLE.filterText}
                value={cookingTimeLength}
                onChangeText={(text) => {cookingTimeLength.value = text.replaceAll(/[^0-9]/g,"")}}
            />
            <View style={{width: 150}}>
                <Dropdown
                    options={timeUnit}
                    selectorHeight={51}
                    dropdownHeight={FILTER_TEXT_HEIGHT}
                    label={cookingTimeUnit}
                    setLabel={setCookingTimeUnit}
                    inverse={true}
                    borderRadius={FILTER_TEXT_BORDER_RADIUS}
                    minWidth={100}
                    onOpen={() => {setTopDropdown(0)}}/>
            </View>
        </View>
        <View style={[style.horizontalPair, {zIndex: (topDropdown == 1)? 1: 0}]}>
            <Text textStyle={style.section}>Starred</Text>
            <Dropdown
                options={starredOptions}
                selectorHeight={76}
                dropdownHeight={FILTER_TEXT_HEIGHT}
                label={starred}
                setLabel={setStarred}
                inverse={true}
                minWidth={200}
                borderRadius={FILTER_TEXT_BORDER_RADIUS}
                onOpen={() => {setTopDropdown(1)}}/>
        </View>
        <View style={[style.horizontalPair, {zIndex: (topDropdown == 2)? 1: 0}]}>
            <Text textStyle={style.section}>Category</Text>
            <Dropdown
                options={categories}
                selectorHeight={101}
                dropdownHeight={FILTER_TEXT_HEIGHT}
                labelArray={category}
                setLabelArray={setCategory}
                inverse={true}
                minWidth={200}
                checkbox={true}
                checkboxSize={20}
                borderRadius={FILTER_TEXT_BORDER_RADIUS}
                onOpen={() => {setTopDropdown(2)}}/>
        </View>
        <View style={[style.horizontalPair, {zIndex: (topDropdown == 3)? 1: 0, alignItems: 'flex-start'}]}>
            <Text textStyle={style.section}>Ingredients</Text>
            <View style={{gap: 20, flex: 1}}>
                {ingredients.value.map((value, index) => {
                    return renderItem({index: index, ingredient: value, top: index === ingredientIndex})
                })}
                <ButtonWrapper 
                    width={'100%'} 
                    onPress={addIngredient} 
                    backgroundColor={colorScheme.secondary} 
                    borderRadius={FILTER_TEXT_BORDER_RADIUS}
                    borderColor={"white"}
                    borderWidth={1}>
                    <AntDesign name={"plus"} size={20} color={colorScheme.onSecondary}/>
                    <Text textStyle={style.buttonText}>New Ingredient</Text>
                </ButtonWrapper>
            </View>
        </View>
        
        <View style={[style.horizontalPair, {justifyContent: 'center'}]}>
            <ButtonWrapper width={'40%'} onPress={resetFilter} backgroundColor={colorScheme.tertiary}>
                <AntDesign name="sync" size={24} color={colorScheme.onTertiary}/>
                <Text textStyle={style.buttonText}>Reset</Text>
            </ButtonWrapper>
            <ButtonWrapper width={'40%'} onPress={setFilter} backgroundColor={colorScheme.primary}>
                <Feather name="filter" size={26} color={colorScheme.onPrimary}/>
                <Text textStyle={style.buttonText}>Filter</Text>
            </ButtonWrapper>
        </View>
    </View>
}

export const style = StyleSheet.create({
    view:{
        gap: 10,
        padding: 10,
    },
    horizontalPair:{
        flexDirection: 'row',
        gap: 15,
        //alignItems:'center'
    },
    title:{
        fontFamily: "Title",
        fontSize: 30,
        height: 100
    },
    section:{
        fontFamily: "Subtitle",
        fontSize: 25,
        width: 150,
        minWidth: 150,
        marginTop: 5,
    },
    buttonText:{
        fontFamily: 'Body',
        color: 'white',
        fontSize: 20
    },
    horizontalPair2:{
        flexDirection: 'row', 
        alignItems:'center', 
        gap: 5,
        minWidth: 200
    }
})