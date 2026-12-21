import { applyNumberRegex } from "@/components/misc/number-regex"
import { MAIN_STYLE } from "@/constants/styles"
import { IngredientSearchCriteria } from "@/recipe/recipe"
import { ObservableState, TextInput, useNativeState } from "@expo/ui"


type Props = {
    amount: number,
    pos: number,
    ingredients: ObservableState<IngredientSearchCriteria[]>
}

export default function IngredientFilterAmount({amount, pos, ingredients}:Props){

    const text = useNativeState<string>(amount.toString())
    
    return <TextInput
        style={MAIN_STYLE.filterTextInput}
        textStyle={MAIN_STYLE.filterText}
        value={text}
        placeholder = "Amount"
        onChangeText={(newValue) => {
            newValue = applyNumberRegex(newValue);
            let amt = parseFloat(newValue)
            if (Number.isNaN(amt)){           
                amt = 0
            }
            ingredients.value = ingredients.value.map((value, index)=>{
                if (index !== pos){
                    return value
                }
                return {...value, amount: amt}
            })
            text.value = amt.toString()
        }}
    />
}