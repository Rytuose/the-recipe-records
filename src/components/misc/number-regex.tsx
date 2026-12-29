export function applyNumberRegex(text:string){
    const number = text.replaceAll(/[^0-9.]/g,"")
    const decimalSplit = number.split('.')
    return (decimalSplit.length > 1)?decimalSplit[0] + '.' + decimalSplit[1]:decimalSplit[0];
}

export function applyIngredientNumberRegex(text: string):string{
    let number = text.replaceAll(/[^-/ 0-9.]/g,"")
    
    number = number.replaceAll(/ [ ]+/g, " ")
      
    return applyIngredientNumberRegexHelper(number)[0]
}    

function applyIngredientNumberRegexHelper(number: string):[string, boolean]{

    number = number.trim()

    const rangeSplit = number.split('-')
    if (rangeSplit.length > 1){
        let isValid = rangeSplit.length == 2

        let [front, frontValid] = applyIngredientNumberRegexHelper(rangeSplit[0])
        let [end, endValid] = applyIngredientNumberRegexHelper(rangeSplit[1])

        if (!frontValid || front == "" || end == ""){
            return[front, false]
        }
        return [front + " - " + end, endValid && isValid]
    }

    const fractionSplit = number.split('/')
    if (fractionSplit.length > 1){
        if (fractionSplit[0].indexOf('.') !== -1){         
            return [applyIngredientNumberRegexHelper(fractionSplit[0])[0], false]
        }

        let decimalPos = fractionSplit[1].indexOf('.')
        let isValid = decimalPos === -1 && fractionSplit.length === 2

        if (decimalPos !== -1){
            fractionSplit[1] = fractionSplit[1].substring(0, decimalPos)
        }
        
        let front = ""
        let frontValid = false

        let spaceSplit = fractionSplit[0].split(' ').filter((value)=>value!=="")

        if (spaceSplit.length > 2){
            return [applyIngredientNumberRegexHelper(spaceSplit[0])[0], false]
        }
        else if (spaceSplit.length == 2){
            let [f, fValid] = applyIngredientNumberRegexHelper(spaceSplit[0])
            let [e, eValid] = applyIngredientNumberRegexHelper(spaceSplit[1])
        
            if (!fValid || !eValid){
                return [f, false]
            }
            front = f + " " + e
            frontValid = true
        }
        else{
            [front, frontValid] = applyIngredientNumberRegexHelper(fractionSplit[0])
        }

        let [end, endValid] = applyIngredientNumberRegexHelper(fractionSplit[1])

        if (!frontValid || front == "" || end == "" ){
            return [front, false]
        }
        return [front + "/" + end, endValid && isValid]

    }

    const decimalSplit = number.split('.')
    if (decimalSplit.length > 1){
        if (decimalSplit[0] == "" && decimalSplit[1] == ""){
            return ["", false]
        }
        if (decimalSplit[0] == ""){
            decimalSplit[0] = "0"
        }

        let isValid = decimalSplit.length == 2
        let [front, frontValid] = applyIngredientNumberRegexHelper(decimalSplit[0])
        let [end, endValid] = applyIngredientNumberRegexHelper(decimalSplit[1])

        if (!frontValid){
            return [front, false]
        }
        else if (end == ""){
            return [front, endValid && isValid]
        }
        return [front + "." + end, endValid && isValid]
    }


    let spacePos = number.indexOf(' ')

    if (spacePos === -1){
        return [number, true]
    }

    return [number.substring(0, spacePos), false]
}
