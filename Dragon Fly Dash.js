
//board
let board;
let boardWidth = 960;
let boardHeight = 480;
let context;

//dragonfly
let dragonflyWidth = 70.49;
let dragonflyHeight = 58.49;
let dragonflyX = boardWidth/14;
let dragonflyY = boardHeight/2;
let dragonflyImgs = [];
let dragonflyFrame = 0;     // which frame is showing
let frameCounter = 0;       // counts game ticks
let ticksPerFrame = 6;      // lower = faster flutter

let dragonfly = {
    x : dragonflyX,
    y : dragonflyY,
    width : dragonflyWidth,
    height : dragonflyHeight,
} 

//birds
let birdArray = [];
let birdWidth = 80;
let birdHeight = 60;
let birdSpeed = -6;        //faster speed so they are FUN!!
let birdImgs = [];
let birdFrame = 0;
let birdFrameCounter = 0;
let birdTicksPerFrame = 8;

//reeds 
let reedArray = [];
let reedWidth = 156;
let reedHeight = 258;
let reedX = boardWidth;
let reedY = 0;

let topReedImg;
let bottomReedImg;

let reedPaddingX = 30;  
let reedPaddingY = 10;  

//game physics
let velocityX = -4; //reeds moving left
let velocityY = 0; //dragonfly jump speed
let gravity = 0.4; //dragonfly falling speed

let gameOver = false;
let flyArray = [];
let flyWidth = 40;
let flyHeight = 40;
let flyImgs = [];
let flyFrame = 0;
let flyFrameCounter = 0;
let flyTicksPerFrame = 6;
let fliesCollected = 0;

window.onload = function(){
    board = document.getElementById("board");
    board.height = boardHeight;
    board.width = boardWidth;
    context = board.getContext("2d")

    context.fillStyle = "green"
    // context.fillRect( dragonfly.x, dragonfly.y, dragonfly.width, dragonfly.height);

    // dragonflyImg = new Image();
    // dragonflyImg.src = "./dragonfly-neutral.svg";
    // dragonflyImg.onload = function() { 
    // context.drawImage(dragonflyImg, dragonfly.x, dragonfly.y, dragonfly.width, dragonfly.height);
    // }

    let dragonflyFrameFiles = [
    "./dragonfly-neutral.svg",
    "./dragonfly-wings-up.svg",
    "./dragonfly-neutral.svg",
    "./dragonfly-wings-down.svg"
];

for (let i = 0; i < dragonflyFrameFiles.length; i++) {
    let img = new Image();
    img.src = dragonflyFrameFiles[i];
    dragonflyImgs.push(img);
    }

let birdFrameFiles = [
    "./bird-neutral.svg",
    "./bird-wings-up.svg",
    "./bird-neutral.svg",
    "./bird-wings-down.svg"
];

for (let i = 0; i < birdFrameFiles.length; i++) {
    let img = new Image();
    img.src = birdFrameFiles[i];
    birdImgs.push(img);
}

let flyFrameFiles = [
    "./bug-neutral.svg",
    "./bug-wings-up.svg",
    "./bug-neutral.svg",
    "./bug-wings-down.svg"
];

for (let i = 0; i < flyFrameFiles.length; i++) {
    let img = new Image();
    img.src = flyFrameFiles[i];
    flyImgs.push(img);
}


setInterval(placeBird, 4000); //every four seconds


    topReedImg = new Image();
    topReedImg.src = "./hanging-plant-late.svg";

    bottomReedImg = new Image();
    bottomReedImg.src = "./reeds-late.svg";

    requestAnimationFrame(update);
    setInterval(placeReeds, 1500); //every 1.5 seconds
    document.addEventListener("keydown", moveDragonfly);

}

function update() {
    requestAnimationFrame(update)
    if (gameOver) {
        return;
    }
    context.clearRect(0, 0, board.width, board.height);

    //dragonfly
    velocityY += gravity;
    // dragonfly.y += velocityY;
    dragonfly.y = Math.max(dragonfly.y + velocityY, 0); //prevent dragonfly from going above the board
    frameCounter++;
    if (frameCounter % ticksPerFrame == 0) {
    dragonflyFrame = (dragonflyFrame + 1) % dragonflyImgs.length;
    }
    context.drawImage(dragonflyImgs[dragonflyFrame], dragonfly.x, dragonfly.y, dragonfly.width, dragonfly.height);
    if (dragonfly.y > board.height) {
        gameOver = true;
    }

    //birds
    birdFrameCounter++;
    if (birdFrameCounter % birdTicksPerFrame == 0) {
        birdFrame = (birdFrame + 1) % birdImgs.length;
    }

    for (let i = 0; i < birdArray.length; i++) {
        let bird = birdArray[i];
        bird.x += birdSpeed;
        context.drawImage(birdImgs[birdFrame], bird.x, bird.y, bird.width, bird.height);

        //slightly smaller hitbox for birds
        let birdHitbox = {
            x: bird.x + 5,
            y: bird.y + 5,
            width: bird.width - 10,
            height: bird.height - 10
        };

     //remove birds that have left the screen
         while (birdArray.length > 0 && birdArray[0].x < -birdWidth) {
        birdArray.shift();
}

        if (detectCollision(dragonfly, birdHitbox)) {
            gameOver = true;
            }

    }

    //bugs  
    flyFrameCounter++;
    if (flyFrameCounter % flyTicksPerFrame == 0) {
        flyFrame = (flyFrame + 1) % flyImgs.length;
    }

    // loop backwards so removing a fly doesn't skip the next one
    for (let i = flyArray.length - 1; i >= 0; i--) {
        let fly = flyArray[i];
        fly.x += velocityX; // scrolls with the reeds

        if (fly.x < -flyWidth) {
            flyArray.splice(i, 1);
            continue;
        }

        context.drawImage(flyImgs[flyFrame], fly.x, fly.y, fly.width, fly.height);

        if (detectCollision(dragonfly, fly)) {
            fliesCollected++;
            flyArray.splice(i, 1); // fly disappears when caught
        }
    }


    //reeds
    for (let i = 0; i < reedArray.length; i++) {
        let reed = reedArray[i];
        reed.x += velocityX;
        context.drawImage(reed.img, reed.x, reed.y, reed.width, reed.height);

        // if (!reed.passed && dragonfly.x > reed.x + reed.width) {
        //     score += 0.5;
        //     reed.passed = true;
        // }

    //fly counter
        context.drawImage(flyImgs[0], 10, 10, 40, 40);
        context.fillStyle = "black";
        context.font = "45px sans-serif";
        context.fillText(fliesCollected, 60, 50);

    let reedHitbox = {
        x : reed.x + reedPaddingX,
        y : reed.y + reedPaddingY,
        width : reed.width - reedPaddingX * 2,
        height : reed.height - reedPaddingY * 2
    };

    if (detectCollision(dragonfly, reedHitbox)) {
    gameOver = true;
        }
    }

    //clear reeds that have gone off screen
    while (reedArray.length > 0 && reedArray[0].x < -reedWidth) {
        reedArray.shift(); //remove first element from array
    }


    if (gameOver) {
    context.save();
    context.fillStyle = "black";
    context.font = "60px sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText("GAME OVER", board.width / 2, board.height / 2);
    context.restore();
}
    
}

function placeReeds() {
    if (gameOver) {
        return;
    }

    let randomReedY =  reedY - reedHeight/4 - Math.random() * (reedHeight/2);
    let openingSpace = board.height/2;

    let topReed = {
        img : topReedImg,
        x : reedX,
        y : randomReedY,
        width : reedWidth,
        height : reedHeight,
        passed : false
    }

    reedArray.push(topReed);

    let bottomReed = {
        img : bottomReedImg,
        x : reedX,
        y : randomReedY + reedHeight + openingSpace,
        width : reedWidth,
        height : reedHeight,
        passed : false
    }
    reedArray.push(bottomReed);

    // gap runs from the bottom of the top reed to the top of the bottom reed
    if (Math.random() < 0.7) { 
    placeFlies(randomReedY + reedHeight, randomReedY + reedHeight + openingSpace);
    }
}

function moveDragonfly(e) {
    if (e.code == "Space" || e.code == "ArrowUp") {
        //jump
        velocityY = -6;

        //reset game
        if (gameOver) {
            dragonfly.y = dragonflyY;
            reedArray = [];
            gameOver = false;
            birdArray = [];
            fliesCollected = 0;
            flyArray = [];

        }
    }
}

function placeBird() {
    if (gameOver) {
        return;
    }

    let randomBirdY = Math.random() * (board.height - birdHeight);
    let bird = {
        img : birdImgs[birdFrame],
        x : board.width,
        y : randomBirdY,
        width : birdWidth,
        height : birdHeight
    };
    birdArray.push(bird);
}

function placeFlies(gapTop, gapBottom) {
    let patterns = ["row", "arc", "wave"];
    let pattern = patterns[Math.floor(Math.random() * patterns.length)];
    let count = 5;
    let spacing = 50;
    let midY = (gapTop + gapBottom) / 2;

    for (let i = 0; i < count; i++) {
        let y = midY;

        if (pattern == "arc") {
            y = midY - Math.sin((i / (count - 1)) * Math.PI) * 60;
        } else if (pattern == "wave") {
            y = midY + Math.sin(i * 1.2) * 50;
        }

        flyArray.push({
            x : reedX + i * spacing,
            y : y - flyHeight / 2,
            width : flyWidth,
            height : flyHeight
        });
    }
}

function detectCollision(a, b) {
    return a.x < b.x + b.width &&
           a.x + a.width > b.x &&
           a.y < b.y + b.height &&
           a.y + a.height > b.y;
}
