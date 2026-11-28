
import { getColorScheme } from "@/constants/color-scheme";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useEffect, useRef, useState } from "react";
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from "react-native";
import { TextInput } from "react-native-gesture-handler";


type Prop = {
    value?: string
    editable?: boolean
    categoryAdd?: boolean
    createCategory?: (category: string) => void
    deleteCategory?: (category: string) => void
}

const MAX_WIDTH = 215;

export default function Category({value, editable, categoryAdd, createCategory, deleteCategory}: Prop){
    
    const timer = useRef(-1);

    const [edit, setEdit] = useState<boolean>(false);
    const editVal = useRef<boolean>(false);
    const [newCategory, setNewCategory] = useState<string>("");
    const [textInputWidth, setTextInputWidth] = useState<number>(0);

    const colorScheme = getColorScheme();

    useEffect(() => {
        editVal.current = edit;
    }, [edit])

    const removeCategory = () => {
        
        if (deleteCategory && value){
            deleteCategory(value);
        }
    }

    const selectCategory = () => {
        console.log("Category Select");
        setNewCategory("");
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

    const onLayout = (event:LayoutChangeEvent) => {
        let width = event.nativeEvent.layout.width;
        console.log("New width " + width);
        
        setTextInputWidth(width);
    }

    const textColor = categoryAdd?'black':colorScheme.onPrimary;
    const textStyle = {paddingBottom: 1, color:textColor, fontFamily:"Body"}

    return <Pressable disabled={edit || !categoryAdd} onPress={selectCategory}>
        <View
            style={[style.view, {paddingRight: editable?5:10, borderWidth: categoryAdd?3:0, backgroundColor: categoryAdd?colorScheme.surfaceContainerHigh:colorScheme.primary}]}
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
                 onChangeText={setNewCategory}
                 style = {[style.textInput, textStyle,
                    {width: Math.min(Math.max(93, textInputWidth + 14), MAX_WIDTH + 93)}]}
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
    </Pressable>
}

export const style = StyleSheet.create({
    view:{
        height: 30,
        borderRadius: 25,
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
})