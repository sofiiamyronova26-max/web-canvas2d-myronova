const canvas = document.getElementById('canvas');


let tool = 'pensil';
let colorNow = '#000000';
let penWidth = 5;
let erWidth = 5;
let prState = null;
let stampImg = new Image();
stampImg.src = './stamp.png';




function* canvasSate(onDraw, onIdle, ) {
    const STATE = {
        IDLE: 0,
        DRAW: 1,
        
    };
let currentState = STATE.IDLE;
const rect = canvas.getBoundingClientRect();
const xRatio = canvas.width / rect.width;
const yRatio = canvas.height / rect.height;

while (true) {
    const event = yield;
    const x = (event.clientX - rect.x) * xRatio;
    const y = (event.clientY - rect.y) * yRatio;
    

    if (event.type === 'mousedown' && currentState === STATE.IDLE) {
    hist();
    if (tool === 'pensil' || tool === 'erase') {
        currentState = STATE.DRAW;
        onDraw(x, y);}else if (tool === 'stamp'){
         onStamp(x, y);   
        }
    }
    else if (event.type === 'mouseup' && currentState === STATE.DRAW){
        currentState = STATE.IDLE;
        onIdle(x, y)
    } else if (event.type === 'mouseleave'){
        currentState = STATE.IDLE;
        onIdle(x, y);
    } else if (event.type === 'mousemove' && currentState === STATE.DRAW) {
        onDraw(x, y);
    }
   
}}

const ctx = canvas.getContext('2d');
let prev= {
    x: undefined,
    y:undefined,
}






const state = canvasSate(
    (x, y) => {
        if(tool === 'pensil'){
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = colorNow;
        ctx.lineWidth = penWidth;} 
        else if(tool === 'erase') {
            ctx.globalCompositeOperation = 'destination-out';
            ctx.lineWidth = erWidth;
        }
       
        ctx.lineCap = 'round'
        ctx.beginPath();

        if (prev.x !== undefined && prev.y !== undefined){
            ctx.moveTo(prev.x, prev.y);

        } else {
            ctx.moveTo(x, y);
        }
        ctx.lineTo(x, y);
        ctx.stroke();

        prev.x = x;
        prev.y = y;
    },
        
        
        
    (x,y) => {
        prev.x = undefined;
        prev.y = undefined;
    }

);

state.next();


canvas.addEventListener('mousedown', (e) => {
    state.next(e);
});

canvas.addEventListener('mousemove', (e) => {
    state.next(e);
});

canvas.addEventListener('mouseup', (e) => {
    state.next(e);
});

canvas.addEventListener('mouseleave', (e) => {
    state.next(e);
});

const penSize = document.getElementById('penWidth');
penSize.addEventListener('input', () =>{
    penWidth = Number(penSize.value);
});
const erSize = document.getElementById('erWidth');
erSize.addEventListener('input', () =>{
    erWidth = Number(erSize.value);
});
const colorSel = document.getElementById('colorNow');
colorSel.addEventListener('input', () =>{
    colorNow = colorSel.value;
});
document.getElementById('pensil').addEventListener('click', () => {
    tool = 'pensil';
});
document.getElementById('erase').addEventListener('click', () => {
    tool = 'erase';
});
document.getElementById('undo').addEventListener('click', () => {
    undo();
});
document.getElementById('clean').addEventListener('click', () => {
    clean();
});
document.getElementById('stamp').addEventListener('click', () => {
    tool = 'stamp';
});




function hist () {
 prState = ctx.getImageData(0, 0, canvas.width, canvas.height)
};

function undo () {
    if (prState !== null) {
        ctx.putImageData(prState, 0, 0);
    }
}

function clean () {
    hist();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function onStamp(x, y) {
const stampSize = penWidth * 2; 
ctx.globalCompositeOperation = 'source-over';  
ctx.drawImage(stampImg, x - stampSize / 2, y - stampSize / 2, stampSize, stampSize); 
}  