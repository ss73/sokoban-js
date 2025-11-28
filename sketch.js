let game;
let images = {};
let promoFont;

function preload() {
    images.wall = loadImage('assets/wall.png');
    images.floor = loadImage('assets/floor.png');
    images.player = loadImage('assets/player.png');
    images.box = loadImage('assets/box.png');
    images.target = loadImage('assets/target.png');
    images.boxOnTarget = loadImage('assets/box_on_target.png');
}

function setup() {
    let canvas = createCanvas(windowWidth, windowHeight); // Initial size, will resize
    canvas.parent('game-container');

    game = new Game(LEVELS);
    game.resize();

    noSmooth(); // Pixel art look

    // Setup button event listeners
    const prevBtn = document.getElementById('prev-level');
    const resetBtn = document.getElementById('reset-level');
    const nextBtn = document.getElementById('next-level');

    if (prevBtn) {
        prevBtn.addEventListener('click', () => game.prevLevel());
    }
    if (resetBtn) {
        resetBtn.addEventListener('click', () => game.resetLevel());
    }
    if (nextBtn) {
        nextBtn.addEventListener('click', () => game.nextLevel());
    }
}

function draw() {
    background(0);
    game.update();
    game.draw();
}

function windowResized() {
    game.resize();
}

function keyPressed() {
    game.handleInput(keyCode);
}

function mousePressed() {
    game.handleMouse(mouseX, mouseY);
}
