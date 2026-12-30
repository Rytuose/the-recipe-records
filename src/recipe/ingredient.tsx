
export class Ingredient{
    name: string = "";
    minQuantity: number = -1;
    maxQuantity: number = -1;
    quantityString: string = "";
    measurement: string = "";
    unitType: string = "";

    toString(portion:number = 1){
        //TODO: this needs to support fractions
        //let str = (this.quantity === -1)? "":parseFloat((this.quantity*portion).toFixed(4)).toString();
        
        let str = ""
        if (this.minQuantity !== -1){
            if (portion === 1){
                str += this.quantityString
            }
            else {
                str += parseFloat((this.minQuantity * portion).toFixed(4)).toString()
                if (this.minQuantity !== this.maxQuantity){
                    str += " - " + parseFloat((this.maxQuantity * portion).toFixed(4)).toString()
                }
            }
        }

        //let str = this.quantityString
        if(this.measurement !== ""){
            if(str.length != 0){
                str += " " 
            }
            str += this.measurement
        }
        if(this.name !== ""){
            if(str.length != 0){
                str += " " 
            }
            str += this.name
        }
        return str;
    }
}