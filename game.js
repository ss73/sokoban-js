class Game {
    constructor(levelsData) {
        this.levelsData = levelsData;
        this.currentLevelIndex = 0;
        this.grid = [];
        this.rows = 0;
        this.cols = 0;
        this.tileSize = 32;
        this.offsetX = 0;
        this.offsetY = 0;
        this.playerPos = { x: 0, y: 0 };
        this.moves = 0;
        this.levelSolved = false;

        this.loadLevel(this.currentLevelIndex);
    }

    loadLevel(index) {
        if (index >= this.levelsData.length) {
            console.log("All levels completed!");
            return;
        }

        if (index < 0) {
            console.log("Already at first level!");
            return;
        }

        this.currentLevelIndex = index;
        const levelRaw = this.levelsData[index];
        this.parseLevel(levelRaw);
        this.resize();
        this.moves = 0;
        this.levelSolved = false;
        this.updateUI();
    }

    nextLevel() {
        if (this.currentLevelIndex < this.levelsData.length - 1) {
            this.loadLevel(this.currentLevelIndex + 1);
        }
    }

    prevLevel() {
        if (this.currentLevelIndex > 0) {
            this.loadLevel(this.currentLevelIndex - 1);
        }
    }

    resetLevel() {
        this.loadLevel(this.currentLevelIndex);
    }

    updateUI() {
        // Update level info display
        const levelInfo = document.getElementById('level-info');
        if (levelInfo) {
            levelInfo.textContent = `LEVEL ${this.currentLevelIndex + 1} / ${this.levelsData.length} | MOVES: ${this.moves}`;
        }

        // Update button states
        const prevBtn = document.getElementById('prev-level');
        const nextBtn = document.getElementById('next-level');

        if (prevBtn) {
            prevBtn.disabled = this.currentLevelIndex === 0;
        }
        if (nextBtn) {
            nextBtn.disabled = this.currentLevelIndex === this.levelsData.length - 1;
        }
    }

    parseLevel(raw) {
        // Don't use trim() as it removes leading spaces from the first line, shifting the map
        // We only want to remove leading/trailing newlines if any
        const lines = raw.replace(/^\n+|\n+$/g, '').split('\n');
        this.rows = lines.length;
        this.cols = 0;
        for (let line of lines) {
            this.cols = Math.max(this.cols, line.length);
        }

        this.grid = [];
        for (let y = 0; y < this.rows; y++) {
            this.grid[y] = [];
            const line = lines[y];
            for (let x = 0; x < this.cols; x++) {
                let char = x < line.length ? line[x] : ' ';

                // Handle player position
                if (char === '@' || char === '+') {
                    this.playerPos = { x, y };
                }

                this.grid[y][x] = char;
            }
        }
    }

    resize() {
        // Calculate tile size to fill screen horizontally OR vertically (whichever hits first)
        // while maintaining aspect ratio and accounting for UI elements

        const tileW = Math.floor(windowWidth / this.cols);

        // Calculate the height taken by controls and level info
        const controlsEl = document.querySelector('.level-controls');
        const levelInfoEl = document.getElementById('level-info');
        let controlsHeight = 0;

        if (controlsEl) {
            controlsHeight += controlsEl.offsetHeight;
        }
        if (levelInfoEl) {
            controlsHeight += levelInfoEl.offsetHeight;
        }

        // Add some padding (margins) - approximately 40px total for margins
        controlsHeight += 40;

        // Available height is window height minus controls, with 10% margin for breathing room
        const availableHeight = (windowHeight - controlsHeight) * 0.9;
        const tileH = Math.floor(availableHeight / this.rows);

        // Use the smaller of the two to ensure the game fits on screen
        this.tileSize = Math.min(tileW, tileH);

        // Ensure a reasonable minimum size
        this.tileSize = Math.max(this.tileSize, 16);

        const canvasW = this.cols * this.tileSize;
        const canvasH = this.rows * this.tileSize;

        resizeCanvas(canvasW, canvasH);
    }

    update() {
        if (this.levelSolved) {
            // Simple delay or transition could go here
        }
    }

    draw() {
        for (let y = 0; y < this.rows; y++) {
            for (let x = 0; x < this.cols; x++) {
                let char = this.grid[y][x];
                let px = x * this.tileSize;
                let py = y * this.tileSize;

                // Draw Floor first for everything except walls (and even walls if transparent)
                if (char !== '#') {
                    image(images.floor, px, py, this.tileSize, this.tileSize);
                }

                switch (char) {
                    case '#':
                        image(images.wall, px, py, this.tileSize, this.tileSize);
                        break;
                    case '.':
                        image(images.target, px, py, this.tileSize, this.tileSize);
                        break;
                    case '$':
                        image(images.box, px, py, this.tileSize, this.tileSize);
                        break;
                    case '*':
                        image(images.target, px, py, this.tileSize, this.tileSize);
                        image(images.boxOnTarget, px, py, this.tileSize, this.tileSize);
                        break;
                    case '@':
                        image(images.player, px, py, this.tileSize, this.tileSize);
                        break;
                    case '+':
                        image(images.target, px, py, this.tileSize, this.tileSize);
                        image(images.player, px, py, this.tileSize, this.tileSize);
                        break;
                }
            }
        }

        if (this.levelSolved) {
            fill(0, 200);
            rect(0, 0, width, height);
            fill(255);
            textAlign(CENTER, CENTER);
            textSize(this.tileSize);
            text("LEVEL COMPLETE!", width / 2, height / 2);
            textSize(this.tileSize / 2);
            text("Press Any Key", width / 2, height / 2 + this.tileSize);
        }
    }

    handleInput(code) {
        if (this.levelSolved) {
            this.loadLevel(this.currentLevelIndex + 1);
            return;
        }

        if (code === 82) { // R key
            this.loadLevel(this.currentLevelIndex);
            return;
        }

        let dx = 0;
        let dy = 0;

        if (code === LEFT_ARROW) dx = -1;
        else if (code === RIGHT_ARROW) dx = 1;
        else if (code === UP_ARROW) dy = -1;
        else if (code === DOWN_ARROW) dy = 1;

        if (dx !== 0 || dy !== 0) {
            this.move(dx, dy);
        }
    }

    handleMouse(mx, my) {
        if (this.levelSolved) {
            this.loadLevel(this.currentLevelIndex + 1);
            return;
        }

        // Convert mouse/touch to grid coords
        const gx = Math.floor(mx / this.tileSize);
        const gy = Math.floor(my / this.tileSize);

        if (gx < 0 || gx >= this.cols || gy < 0 || gy >= this.rows) return;

        // Simple pathfinding or adjacency check
        // For now, let's just support adjacent taps
        const dx = gx - this.playerPos.x;
        const dy = gy - this.playerPos.y;

        if (Math.abs(dx) + Math.abs(dy) === 1) {
            this.move(dx, dy);
        }
    }

    move(dx, dy) {
        const newX = this.playerPos.x + dx;
        const newY = this.playerPos.y + dy;

        const targetChar = this.grid[newY][newX];

        // Wall check
        if (targetChar === '#') return;

        // Box check
        if (targetChar === '$' || targetChar === '*') {
            const boxNewX = newX + dx;
            const boxNewY = newY + dy;
            const boxTargetChar = this.grid[boxNewY][boxNewX];

            // Can we push the box?
            if (boxTargetChar === ' ' || boxTargetChar === '.') {
                // Move box
                this.grid[boxNewY][boxNewX] = (boxTargetChar === '.') ? '*' : '$';
                // Remove box from old spot (will be handled by player move logic below)
            } else {
                return; // Blocked
            }
        }

        // Move player
        // Restore old tile
        const oldChar = this.grid[this.playerPos.y][this.playerPos.x];
        this.grid[this.playerPos.y][this.playerPos.x] = (oldChar === '+') ? '.' : ' ';

        // Set new tile
        const newTileChar = this.grid[newY][newX];
        // Note: if it was a box, we already moved it, so it effectively became empty/target
        // But we need to be careful about what was UNDER the box.
        // Actually, let's simplify:
        // We need to know if the target tile IS a target (static map data)
        // But we are storing state in the grid.
        // Let's check if the NEW position was a target or had a box on a target

        // Wait, simpler logic:
        // 1. Determine what the new cell will become (Player or PlayerOnTarget)
        // 2. Determine what the old cell becomes (Empty or Target)

        // We need to know if a cell is a target.
        // The current grid stores state.
        // If we move to a '.', it becomes '+'.
        // If we move to ' ', it becomes '@'.
        // If we move to '$' (which we pushed), it was on ' ', so it becomes '@'.
        // If we move to '*' (which we pushed), it was on '.', so it becomes '+'.

        let isTarget = (targetChar === '.' || targetChar === '*' || targetChar === '+');
        // Note: targetChar is from BEFORE we moved the box.
        // If it was '$', it was on floor. If '*', on target.

        if (targetChar === '$') isTarget = false;
        if (targetChar === '*') isTarget = true;

        this.grid[newY][newX] = isTarget ? '+' : '@';
        this.playerPos = { x: newX, y: newY };
        this.moves++;
        this.updateUI();

        this.checkWin();
    }

    checkWin() {
        let boxesLeft = 0;
        for (let y = 0; y < this.rows; y++) {
            for (let x = 0; x < this.cols; x++) {
                if (this.grid[y][x] === '$') boxesLeft++;
            }
        }

        if (boxesLeft === 0) {
            this.levelSolved = true;
            console.log("Level Solved!");
        }
    }
}
