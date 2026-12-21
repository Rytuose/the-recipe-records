import { FILTER_TEXT_BORDER_RADIUS, FILTER_TEXT_HEIGHT } from "@/constants/constants"
import { MAIN_STYLE } from "@/constants/styles"
import { IngredientSearchCriteria } from "@/recipe/recipe"
import { ObservableState, TextInput, useNativeState } from "@expo/ui"


type Props = {
    name: string,
    pos: number,
    ingredients: ObservableState<IngredientSearchCriteria[]>
}

export default function IngredientFilterName({name, pos, ingredients}:Props){

    const text = useNativeState<string>(name)
    
    return <TextInput
        style={{height: FILTER_TEXT_HEIGHT, borderRadius: FILTER_TEXT_BORDER_RADIUS}}
        textStyle={MAIN_STYLE.filterText}
        value={text}
        onChangeText={(newValue) => {
            ingredients.value = ingredients.value.map((value, index)=>{
                if (index !== pos){
                    return value
                }
                return {...value, name: newValue}
            })
        }}
    />
}