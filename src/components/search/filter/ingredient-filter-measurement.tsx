import { MAIN_STYLE } from "@/constants/styles"
import { IngredientSearchCriteria } from "@/recipe/recipe"
import { ObservableState, TextInput, useNativeState } from "@expo/ui"


type Props = {
    measurement: string,
    pos: number,
    ingredients: ObservableState<IngredientSearchCriteria[]>
}

export default function IngredientFilterMeasurement({measurement, pos, ingredients}:Props){

    const text = useNativeState<string>(measurement)
    
    return <TextInput
        style={MAIN_STYLE.filterTextInput}
        textStyle={MAIN_STYLE.filterText}
        value={text}
        placeholder = "Measurement"
        onChangeText={(newValue) => {
            ingredients.value = ingredients.value.map((value, index)=>{
                if (index !== pos){
                    return value
                }
                return {...value, amountDisplayUnit:newValue}
            })
        }}
    />
}