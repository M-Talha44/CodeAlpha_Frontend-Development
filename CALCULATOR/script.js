const display = document.getElementById("display");

function append(value){
    display.value += value;
}

function clearDisplay(){
    display.value = "";
}

function deleteLast(){
    display.value = display.value.slice(0,-1);
}

function calculate(){
    try{
        let exp = display.value;

        exp = exp.replace(/(\d+(\.\d+)?)([+\-])(\d+(\.\d+)?)%/g,
        (m,a,_,op,b)=>{
            let percent=(parseFloat(a)*parseFloat(b))/100;
            return op==="+"?`${a}+${percent}`:`${a}-${percent}`;
        });

        exp = exp.replace(/(\d+(\.\d+)?)([\*\/])(\d+(\.\d+)?)%/g,
        (m,a,_,op,b)=>{
            return `${a}${op}${parseFloat(b)/100}`;
        });

        exp = exp.replace(/(\d+(\.\d+)?)%/g,(m,a)=>{
            return parseFloat(a)/100;
        });

        display.value = eval(exp);

    }catch{
        display.value="Error";
    }
}

// Keyboard Support
document.addEventListener("keydown",function(e){

const key=e.key;

if((key>="0"&&key<="9")||key==="."||
["+","-","*","/","%"].includes(key)){
display.value+=key;
}

else if(key==="Enter"||key==="="){
e.preventDefault();
calculate();
}

else if(key==="Backspace"){
deleteLast();
}

else if(key==="Escape"){
clearDisplay();
}

});