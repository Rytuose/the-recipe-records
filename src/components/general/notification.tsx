import { StyleSheet, Text, View } from "react-native";

export const NOTIFICATION_ERROR = "#df9090"
export const NOTIFICATION_WARNING = "#eee16a"
export const NOTIFICATION_SUCCESS = "#557e4d"

type Props = {
  text:string,
  color: string,
  offset: number
}

export default function Notification({text, color, offset}: Props){

    if (text === ""){
      return <></>
    }
    
    return <View style={[style.notification, {backgroundColor: color, bottom: offset + 10} ]}>
        <Text>{text}</Text>
    </View>
}

export const style = StyleSheet.create({
  notification:{
    minHeight: 40,
    zIndex: 999,
    position: 'absolute',
    marginHorizontal: 10,
    padding: 10,
    borderRadius: 10
  }
})
