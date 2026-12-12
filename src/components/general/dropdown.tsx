import { getColorScheme } from "@/constants/color-scheme";
import AntDesign from "@expo/vector-icons/AntDesign";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useCallback, useRef, useState } from "react";
import { FlatList, Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";


type Props = {
    options: string[],
    label?: string,
    selectorHeight?: number,
    dropdownHeight?: number,
    imageSize?: number,
    inverse?: boolean,
    borderRadius?: number,
    minWidth?:number,
    checkbox?: boolean,
    checkboxSize?: number,
    labelArray?: string[],
    setLabel?: (label:string) => void
    setLabelArray?: (label: string[]) => void
    onOpen?: () => void
}

export default function Dropdown({options, label, selectorHeight = 76, dropdownHeight = 35, 
    imageSize = 25, inverse = false, borderRadius = 0, checkbox = false, checkboxSize = 0, 
    minWidth, labelArray, setLabel, setLabelArray, onOpen}: Props){

    const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);
    const {height} = useWindowDimensions();
    const colorScheme = getColorScheme();
    const view = useRef<View>(null);
    const yPos = useRef<number>(0);

    const focus = useRef<number>(0);

    const toggleDropdown = () => {
        setDropdownOpen(!dropdownOpen);
        if (view.current){
            if (Platform.OS == 'web'){
                const rect = view.current.getBoundingClientRect()
                yPos.current = rect.top + rect.height
                console.log(rect.top + " " + rect.height);
            }
            else{
                //TODO: Check on mobile
                view.current.measure((x, y, width, height, pageX, pageY) => {
                console.log("Setting y " + pageY +  " " + y + " " + height + " " + (height + pageY));
                yPos.current = height + pageY
            })
            }
        }
        if (onOpen){
            onOpen();
        }
    }

    const selectItem = useCallback((item:string) => {
        if (labelArray && setLabelArray) {
            if (labelArray.includes(item)){
                console.log("Delete");
                setLabelArray(labelArray.filter((value) => {
                    return value !== item;
                }))
            }
            else{
                let newCategories = [item, ...labelArray].sort()
                setLabelArray(newCategories)
            }
        }
        else{
            setDropdownOpen(false);
            setLabel?.(item);
        }
    }, [labelArray, setLabelArray, setLabel]);

    const renderItem = useCallback(({item}:{item:string}) => {
        return <Pressable onPress={() => selectItem(item)}>
            <View style={style.row}>
                {/* TODO: Rendering image causes flickering, preload image */}
                {checkbox && (labelArray?.includes(item))?
                <MaterialCommunityIcons name="checkbox-marked" size={checkboxSize} color={colorScheme.primary}/>:
                <MaterialCommunityIcons name="checkbox-blank-outline" size={checkboxSize}/>}
                <Text style={style.dropdownText} selectable={false}>{item}</Text>
            </View>
        </Pressable>
    }, [labelArray, selectItem])

    const color = (inverse)?'white':'black';
    const bottom = selectorHeight + yPos.current < height;

    const onBlur = (e:any) => {
        focus.current -= 1
        //TODO: Check on mobile
        setTimeout(() => {
            if (focus.current < 0){
                setDropdownOpen(false);
            }
        }, 0)
    }

    const onFocus = (e:any) => {
        focus.current += 1
    }

    focus.current = 0;

    let labelString = label;
    if (labelArray){  
        if (labelArray.length == 0) {
            labelString = "--";
        }
        else{
            labelString = labelArray.reduce((str, val) => {return str + val + ", "}, "")
            labelString = labelString.substring(0, labelString.length - 2)
        }
        console.log("Label Array on render 2 " + labelArray.toString());
    }

    return <View style={[style.mainView, {minWidth: minWidth}]} onFocus={onFocus} onBlur={onBlur}>
            <Pressable style={{width: '100%'}} onPress={toggleDropdown} >
                <View ref={view} style={[style.bar, {
                    height: dropdownHeight, 
                    borderColor: color, 
                    borderBottomLeftRadius:(dropdownOpen && bottom ?0:borderRadius), 
                    borderBottomRightRadius:(dropdownOpen && bottom?0:borderRadius),
                    borderTopLeftRadius:(dropdownOpen && !bottom? 0 : borderRadius),
                    borderTopRightRadius:(dropdownOpen && !bottom? 0: borderRadius),
                    }]}
                    >
                    <Text style={[style.text, {color: color}]} selectable={false}>{labelString}</Text>
                    <View style={{alignItems: 'flex-end'}}>
                        {dropdownOpen && <AntDesign name={"up"} size={imageSize} color = {color}/>}
                        {!dropdownOpen && <AntDesign name={"down"} size={imageSize} color = {color}/>}
                    </View>
                </View>
            </Pressable>
        {dropdownOpen && 
            <>
                <FlatList
                style= {[style.dropdown,
                    {
                        marginTop: (bottom)? dropdownHeight: -selectorHeight, 
                        borderColor: color,
                        borderBottomWidth: (bottom) ? 1 : 0,
                        borderTopWidth: (bottom) ? 0 : 1,
                        borderTopLeftRadius:(dropdownOpen && bottom ?0:borderRadius), 
                        borderTopRightRadius:(dropdownOpen && bottom?0:borderRadius),
                        borderBottomLeftRadius:(dropdownOpen && !bottom? 0 : borderRadius),
                        borderBottomRightRadius:(dropdownOpen && !bottom? 0: borderRadius),
                        height: selectorHeight,
                    }
                ]} 
                data={options} 
                renderItem={renderItem}
                
                />
            </>

        }
    </View>
}


export const style = StyleSheet.create({
    mainView:{
        alignItems: 'center',
        flex: 1,
    },
    bar:{
        flexDirection:'row',
        gap: 10,
        alignItems:'center',
        borderWidth: 1,
        borderColor: 'black',
        paddingHorizontal: 5,
        width: '100%', 
    },
    text:{
        flex: 1,
        fontSize: 20,
        fontFamily: "Body",
        marginHorizontal: 10,
    },
    dropdown:{
        position: 'absolute',
        width: '100%',
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: 'black',
    },
    dropdownText:{
        fontSize: 15,
        fontFamily: "Body",
        marginHorizontal: 10
    },
    row:{
        flexDirection: 'row', 
        alignItems: 'center',
        marginStart: 5,
        gap: 5
    }
})