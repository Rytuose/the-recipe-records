import { PropsWithChildren } from 'react';
import { ColorValue, DimensionValue, Pressable, StyleSheet } from "react-native";

type Props = PropsWithChildren<{
    width: DimensionValue
    height?: DimensionValue
    borderWidth?: number
    backgroundColor?: string
    borderRadius?: number
    borderColor?: ColorValue
    onPress?: () => void
}>


export default function ButtonWrapper({width, height, borderWidth = 3, backgroundColor, children, borderRadius = 25, borderColor='black', onPress}: Props){
  return <Pressable 
    style={[style.view, 
        {width: width, 
        height: height, 
        borderWidth: borderWidth, 
        borderRadius: borderRadius,
        borderColor: borderColor, 
        backgroundColor: backgroundColor}]}
    onPress={onPress}>
      {children}
    </Pressable>
}

export const style = StyleSheet.create({
    view:{
        height: 40, 
        borderColor: "black",
        borderWidth: 3,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 10,
        gap: 5
    }
})