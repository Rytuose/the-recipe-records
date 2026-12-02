
import { getColorScheme } from "@/constants/color-scheme";
import { getAllCategories } from "@/db/recipe-db";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useEffect, useRef, useState } from "react";
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from "react-native";
import { TextInput } from "react-native-gesture-handler";


type Prop = {
    value?: string
    editable?: boolean
    categoryAdd?: boolean
    categories? : string[]
    createCategory?: (category: string) => void
    deleteCategory?: (category: string) => void
}

const MAX_WIDTH = 215;

export default function Category({value, editable, categoryAdd, categories, createCategory, deleteCategory}: Prop){
    
    const timer = useRef(-1);

    const [edit, setEdit] = useState<boolean>(false);
    const editVal = useRef<boolean>(false);
    const [newCategory, setNewCategory] = useState<string>("");
    const [textInputWidth, setTextInputWidth] = useState<number>(0);
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const existingCategories = useRef<string[]>([]);

    const colorScheme = getColorScheme();

    useEffect(() => {
        editVal.current = edit;
    }, [edit])

    const removeCategory = () => {
        
        if (deleteCategory && value){
            deleteCategory(value);
        }
    }

    const selectCategory = async () => {
        console.log("Category Select");
        setNewCategory("");
        existingCategories.current = await getAllCategories();
        setSuggestions([]);
        setEdit(true);
    }

    const addCategory = () => {
        timer.current = setTimeout(() => {
            if (editVal.current){
                console.log("Add Category " + newCategory);
                if (createCategory && newCategory.length > 0){
                    createCategory(newCategory);
                }
                setEdit(false)
            }
        }, 50)
    }

    const addSuggestion = (value: string) => {
        if(createCategory && value.length > 0){
            createCategory(value);
        }
        setEdit(false)
    }

    const onLayout = (event:LayoutChangeEvent) => {
        let width = event.nativeEvent.layout.width;
        console.log("New width " + width);
        
        setTextInputWidth(width);
    }

    const findSuggestions = (str:string, max: number) => {
        let low = 0;
        let high = existingCategories.current.length;

        while (low < high) {
            const middle = Math.floor((low + high) / 2);
            if (existingCategories.current[middle] < str) {
                low = middle + 1;
            } else {
                high = middle;
            }
        }

        let set = new Set<string>([]);
        for (let category in categories) {
            set.add(category);
        }

        const matches: string[] = [];
        for (let index = low; index < existingCategories.current.length && matches.length < max; index++) {
            if (!existingCategories.current[index].startsWith(str)) {
                break;
            }
            if (!set.has(existingCategories.current[index])){
                matches.push(existingCategories.current[index]);
            }
        }
        setSuggestions(matches);
    }

    const textColor = categoryAdd?'black':colorScheme.onPrimary;
    const textStyle = {paddingBottom: 1, color:textColor, fontFamily:"Body"}

    const width = Math.min(Math.max(93, textInputWidth + 14), MAX_WIDTH + 93)

    return <Pressable disabled={edit || !categoryAdd} onPress={selectCategory}>
        <View
            style={[style.view, {
                paddingRight: editable?5:10, 
                borderWidth: categoryAdd?3:0, 
                backgroundColor: categoryAdd?colorScheme.surfaceContainerHigh:colorScheme.primary,
                borderBottomLeftRadius: (edit && newCategory != "" && suggestions.length > 0)?0:15,
                borderBottomRightRadius: (edit && newCategory != "" && suggestions.length > 0)?0:15
            }]}
            >
            {!edit && <View style={{maxWidth: MAX_WIDTH + 93}}>
                <Text style={textStyle} ellipsizeMode="tail" numberOfLines={1}>{(categoryAdd)?"Add Category":value}</Text>
            </View>}
            {edit && <View style={{flexDirection: 'row'}}>
                <Text style={[style.text, {position:'absolute', color:"#00000000", pointerEvents: 'none'}]} 
                selectable={false} 
                onLayout={onLayout}>
                    {newCategory.replace(/ /g, '\u00A0')}
                </Text>
                <TextInput
                 autoFocus={true}
                 value={newCategory}
                 onChangeText={async (value) => {
                    setNewCategory(value);
                    // let recommendations = await getCategoryRecommendations(value, categories ?? [], 3);
                    // setSuggestions(recommendations);
                    findSuggestions(value, 3);
                }}
                 style = {[style.textInput, textStyle,
                    {width: width}]}
                 onBlur={addCategory}
                 />
            </View>}
            
            {editable &&
            <Pressable style={{ width: 26, alignItems:'center'}} onPress={removeCategory}>
                <Ionicons name="close" size={24} color={textColor}/>
            </Pressable>}
            {categoryAdd && edit &&
                <Pressable style={{ width: 26, alignItems:'center'}}
                    onFocus={() => {clearTimeout(timer.current)}}
                    onPress={() => {
                     clearTimeout(timer.current);
                     setEdit(false);
                    }}
                    onPressOut={async ()=>{addCategory()}}
                    onBlur={async ()=>{addCategory()}}
                    >
                    <Ionicons name="close" size={24} color={textColor}/>
                </Pressable>}
        
            {categoryAdd && !edit && <Ionicons name="add" size={24} color={textColor}/>}
        </View>
        {edit && newCategory !== "" && 
            suggestions.map((value, index) => {
                return <Pressable key={value} 
                    onPress={() => {
                        clearTimeout(timer.current); 
                        addSuggestion(value);
                        console.log("Pressed Category " + value);}}
                    onFocus={() => {clearTimeout(timer.current)}}
                    onBlur={async ()=>{addCategory()}}>
                    <View style={[style.suggestion,{
                        backgroundColor: (index % 2 === 0)?colorScheme.tertiary:colorScheme.surfaceContainerHigh,
                        width: width + 54,
                        marginTop: 27*index,
                        borderBottomRightRadius: (index === suggestions.length - 1)?15:0,
                        borderBottomLeftRadius: (index === suggestions.length - 1)?15:0,
                        borderBottomWidth: (index === suggestions.length - 1)?3:0,
                    }]}>
                        <Text style={style.text}>{value}</Text>
                    </View>
                </Pressable>
            })
        }
    </Pressable>
}

export const style = StyleSheet.create({
    view:{
        height: 30,
        borderRadius: 15,
        borderColor: "black",
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingLeft: 10,
        //maxWidth: MAX_WIDTH,
        gap: 2
    },
    textInput:{
        fontFamily:'Body',
        outlineStyle:'none' as any,
        borderWidth: 0
    },
    text:{
        fontFamily:"Body",
    },
    suggestion:{
        height: 27,
        position: 'absolute',
        alignItems: 'center',
        justifyContent: 'center',
        paddingLeft: 10,
        borderLeftWidth: 3,
        borderRightWidth: 3,
        borderColor: "black"
    }
})