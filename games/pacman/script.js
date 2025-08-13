class PacmanGame {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.gridSize = 20;
        this.rows = this.canvas.height / this.gridSize;
        this.cols = this.canvas.width / this.gridSize;
        
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.gameRunning = false;
        this.gamePaused = false;
        this.gameOver = false;
        
        this.pacman = {
            x: 1,
            y: 1,
            direction: 'right',
            nextDirection: 'right'
        };
        
        this.ghosts = [];
        this.dots = [];
        this.walls = [];
        this.powerPellets = [];
        this.fruits = [];
        this.ghostsEatable = false;
        this.ghostTimer = 0;
        this.fruitTimer = 0;
        this.fruitSpawnDelay = 200; // ~20 seconds at faster game speed (200 * 100ms)
        
        this.initializeLevel();
        this.setupEventListeners();
        this.setupMobileControls();
        this.gameLoop();
    }

    initializeLevel() {
        this.createMaze();
        this.placeDots();
        this.placeGhosts();
        this.fruits = []; // Clear fruits for new level
        this.fruitTimer = 0; // Reset fruit timer
        this.updateDisplay();
    }

    createMaze() {
        // Simple maze layout (1 = wall, 0 = empty)
        const maze = [
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,1,1,1,1,0,1,1,1,1,1,0,0,1,1,0,0,1,1,1,1,1,0,1,1,1,1,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,1,1,1,1,0,1,1,0,1,1,1,1,1,1,1,1,1,1,0,1,1,0,1,1,1,1,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,1,1,1,1,1,0,1,1,1,1,1,0,0,1,1,0,0,1,1,1,1,1,0,1,1,1,1,1,1],
            [0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0],
            [0,0,0,0,0,1,0,0,1,1,0,0,0,0,0,0,0,0,0,0,1,1,0,0,1,0,0,0,0,0],
            [1,1,1,1,1,1,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,1,1,1,1,1,1],
            [0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0],
            [1,1,1,1,1,1,0,0,1,1,1,1,0,0,0,0,0,0,1,1,1,1,0,0,1,1,1,1,1,1],
            [0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0],
            [0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0],
            [1,1,1,1,1,1,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,1,1,1,1,1,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,1,1,1,1,0,1,1,1,1,1,0,0,1,1,0,0,1,1,1,1,1,0,1,1,1,1,0,1],
            [1,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,1],
            [1,1,1,0,1,0,1,1,0,1,1,1,1,1,1,1,1,1,1,1,0,1,1,0,1,0,1,1,1,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,0,1,1,1,1,1,1,1,1,1,1,0,0,1,1,0,0,1,1,1,1,1,1,1,1,1,1,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
        ];
        
        this.walls = [];
        for (let row = 0; row < maze.length; row++) {
            for (let col = 0; col < maze[row].length; col++) {
                if (maze[row][col] === 1) {
                    this.walls.push({x: col, y: row});
                }
            }
        }
    }

    placeDots() {
        this.dots = [];
        this.powerPellets = [];
        
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                if (!this.isWall(col, row) && !(col === 1 && row === 1)) {
                    // Place power pellets in corners
                    if ((col === 1 && row === 3) || (col === this.cols-2 && row === 3) ||
                        (col === 1 && row === this.rows-4) || (col === this.cols-2 && row === this.rows-4)) {
                        this.powerPellets.push({x: col, y: row});
                    } else {
                        // Skip some dots in higher levels to make it easier
                        const skipChance = Math.min(this.level * 0.05, 0.3); // Skip up to 30% of dots
                        if (Math.random() > skipChance) {
                            this.dots.push({x: col, y: row});
                        }
                    }
                }
            }
        }
        
        // Ensure minimum number of dots
        const minDots = Math.max(50, 100 - this.level * 5);
        while (this.dots.length < minDots) {
            for (let row = 0; row < this.rows && this.dots.length < minDots; row++) {
                for (let col = 0; col < this.cols && this.dots.length < minDots; col++) {
                    if (!this.isWall(col, row) && !(col === 1 && row === 1) &&
                        !this.dots.some(dot => dot.x === col && dot.y === row) &&
                        !this.powerPellets.some(pellet => pellet.x === col && pellet.y === row)) {
                        if (Math.random() > 0.7) {
                            this.dots.push({x: col, y: row});
                        }
                    }
                }
            }
        }
    }

    placeGhosts() {
        const colors = ['#FF0000', '#FFB6C1', '#00FFFF', '#FFB852'];
        this.ghosts = [];
        
        // Add more ghosts in higher levels
        const ghostCount = Math.min(4 + Math.floor(this.level / 3), 8);
        
        for (let i = 0; i < ghostCount; i++) {
            this.ghosts.push({
                x: 14 + (i % 2),
                y: 11 + Math.floor(i / 2),
                direction: ['up', 'down', 'left', 'right'][i % 4],
                color: colors[i % colors.length],
                eatable: false,
                eaten: false
            });
        }
    }

    spawnFruit() {
        // Find empty spots to spawn fruit
        const emptySpots = [];
        for (let row = 1; row < this.rows - 1; row++) {
            for (let col = 1; col < this.cols - 1; col++) {
                if (!this.isWall(col, row) && 
                    !this.dots.some(dot => dot.x === col && dot.y === row) &&
                    !this.powerPellets.some(pellet => pellet.x === col && pellet.y === row) &&
                    !(col === this.pacman.x && row === this.pacman.y)) {
                    emptySpots.push({x: col, y: row});
                }
            }
        }
        
        if (emptySpots.length > 0) {
            const spot = emptySpots[Math.floor(Math.random() * emptySpots.length)];
            const fruitTypes = ['🍒', '🍓', '🍊', '🍎', '🍇', '🍌'];
            this.fruits.push({
                x: spot.x,
                y: spot.y,
                type: fruitTypes[Math.floor(Math.random() * fruitTypes.length)],
                timer: 200 // Fruit disappears after some time
            });
        }
    }

    isWall(x, y) {
        return this.walls.some(wall => wall.x === x && wall.y === y);
    }

    canMove(x, y, direction) {
        let newX = x, newY = y;
        
        switch (direction) {
            case 'up': newY--; break;
            case 'down': newY++; break;
            case 'left': newX--; break;
            case 'right': newX++; break;
        }
        
        // Handle screen wrapping
        if (newX < 0) newX = this.cols - 1;
        if (newX >= this.cols) newX = 0;
        if (newY < 0) newY = this.rows - 1;
        if (newY >= this.rows) newY = 0;
        
        return !this.isWall(newX, newY);
    }

    movePacman() {
        // Try to change direction if requested
        if (this.pacman.nextDirection !== this.pacman.direction) {
            if (this.canMove(this.pacman.x, this.pacman.y, this.pacman.nextDirection)) {
                this.pacman.direction = this.pacman.nextDirection;
            }
        }
        
        if (this.canMove(this.pacman.x, this.pacman.y, this.pacman.direction)) {
            switch (this.pacman.direction) {
                case 'up': this.pacman.y--; break;
                case 'down': this.pacman.y++; break;
                case 'left': this.pacman.x--; break;
                case 'right': this.pacman.x++; break;
            }
            
            // Handle screen wrapping
            if (this.pacman.x < 0) this.pacman.x = this.cols - 1;
            if (this.pacman.x >= this.cols) this.pacman.x = 0;
            if (this.pacman.y < 0) this.pacman.y = this.rows - 1;
            if (this.pacman.y >= this.rows) this.pacman.y = 0;
        }
    }

    moveGhosts() {
        this.ghosts.forEach(ghost => {
            if (ghost.eaten) return;
            
            // Much slower AI: randomly change direction less frequently
            if (Math.random() < 0.03) { // Reduced from 0.1 to 0.03
                const directions = ['up', 'down', 'left', 'right'];
                ghost.direction = directions[Math.floor(Math.random() * directions.length)];
            }
            
            if (this.canMove(ghost.x, ghost.y, ghost.direction)) {
                switch (ghost.direction) {
                    case 'up': ghost.y--; break;
                    case 'down': ghost.y++; break;
                    case 'left': ghost.x--; break;
                    case 'right': ghost.x++; break;
                }
                
                // Handle screen wrapping
                if (ghost.x < 0) ghost.x = this.cols - 1;
                if (ghost.x >= this.cols) ghost.x = 0;
                if (ghost.y < 0) ghost.y = this.rows - 1;
                if (ghost.y >= this.rows) ghost.y = 0;
            } else {
                // Change direction if can't move (less frequent)
                const directions = ['up', 'down', 'left', 'right'];
                ghost.direction = directions[Math.floor(Math.random() * directions.length)];
            }
        });
    }

    checkCollisions() {
        // Check dot collection
        this.dots = this.dots.filter(dot => {
            if (dot.x === this.pacman.x && dot.y === this.pacman.y) {
                this.score += 10;
                return false;
            }
            return true;
        });
        
        // Check power pellet collection
        this.powerPellets = this.powerPellets.filter(pellet => {
            if (pellet.x === this.pacman.x && pellet.y === this.pacman.y) {
                this.score += 50;
                this.activatePowerMode();
                return false;
            }
            return true;
        });
        
        // Check fruit collection
        this.fruits = this.fruits.filter(fruit => {
            if (fruit.x === this.pacman.x && fruit.y === this.pacman.y) {
                this.score += 200;
                return false;
            }
            return true;
        });
        
        // Check ghost collisions
        this.ghosts.forEach(ghost => {
            if (ghost.x === this.pacman.x && ghost.y === this.pacman.y && !ghost.eaten) {
                if (ghost.eatable) {
                    // Eat the ghost
                    ghost.eaten = true;
                    this.score += 200;
                } else {
                    // Pacman dies
                    this.lives--;
                    this.resetPositions();
                    
                    if (this.lives <= 0) {
                        this.endGame();
                    }
                }
            }
        });
        
        // Check level completion - either all dots eaten OR all ghosts eaten
        const allDotsEaten = this.dots.length === 0 && this.powerPellets.length === 0;
        const allGhostsEaten = this.ghosts.every(ghost => ghost.eaten);
        
        if (allDotsEaten || allGhostsEaten) {
            this.level++;
            this.score += 1000; // Level completion bonus
            this.initializeLevel();
        }
    }

    activatePowerMode() {
        this.ghostsEatable = true;
        this.ghostTimer = 100; // 10 seconds at faster game speed (100 frames * 100ms = 10 seconds)
        this.ghosts.forEach(ghost => {
            if (!ghost.eaten) {
                ghost.eatable = true;
            }
        });
    }

    resetPositions() {
        this.pacman.x = 1;
        this.pacman.y = 1;
        this.pacman.direction = 'right';
        this.pacman.nextDirection = 'right';
        
        // Reset ghosts
        const startPositions = [
            {x: 14, y: 11},
            {x: 15, y: 11},
            {x: 14, y: 12},
            {x: 15, y: 12}
        ];
        
        this.ghosts.forEach((ghost, i) => {
            if (i < startPositions.length) {
                ghost.x = startPositions[i].x;
                ghost.y = startPositions[i].y;
            }
            ghost.eaten = false;
            ghost.eatable = false;
        });
        
        this.ghostsEatable = false;
        this.ghostTimer = 0;
        this.fruitTimer = 0; // Reset fruit timer
    }

    update() {
        if (!this.gameRunning || this.gamePaused || this.gameOver) return;
        
        this.movePacman();
        this.moveGhosts();
        this.checkCollisions();
        
        // Update power mode timer
        if (this.ghostsEatable) {
            this.ghostTimer--;
            if (this.ghostTimer <= 0) {
                this.ghostsEatable = false;
                this.ghosts.forEach(ghost => {
                    ghost.eatable = false;
                });
            }
        }
        
        // Handle fruit spawning
        this.fruitTimer++;
        if (this.fruitTimer >= this.fruitSpawnDelay && this.fruits.length === 0) {
            this.spawnFruit();
            this.fruitTimer = 0;
        }
        
        this.updateDisplay();
    }

    render() {
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw walls
        this.ctx.fillStyle = '#0000FF';
        this.walls.forEach(wall => {
            this.ctx.fillRect(wall.x * this.gridSize, wall.y * this.gridSize, 
                            this.gridSize, this.gridSize);
        });
        
        // Draw dots
        this.ctx.fillStyle = '#FFFF00';
        this.dots.forEach(dot => {
            this.ctx.beginPath();
            this.ctx.arc(dot.x * this.gridSize + this.gridSize/2, 
                        dot.y * this.gridSize + this.gridSize/2, 2, 0, 2 * Math.PI);
            this.ctx.fill();
        });
        
        // Draw power pellets
        this.ctx.fillStyle = '#FFFF00';
        this.powerPellets.forEach(pellet => {
            this.ctx.beginPath();
            this.ctx.arc(pellet.x * this.gridSize + this.gridSize/2, 
                        pellet.y * this.gridSize + this.gridSize/2, 6, 0, 2 * Math.PI);
            this.ctx.fill();
        });
        
        // Draw fruits
        this.fruits.forEach((fruit, index) => {
            this.ctx.font = `${this.gridSize - 4}px Arial`;
            this.ctx.textAlign = 'center';
            this.ctx.fillText(fruit.type, 
                            fruit.x * this.gridSize + this.gridSize/2, 
                            fruit.y * this.gridSize + this.gridSize/2 + 6);
            
            // Decrease fruit timer
            fruit.timer--;
            if (fruit.timer <= 0) {
                this.fruits.splice(index, 1);
            }
        });
        
        // Draw ghosts
        this.ghosts.forEach(ghost => {
            if (ghost.eaten) return;
            
            this.ctx.fillStyle = ghost.eatable ? '#0000FF' : ghost.color;
            this.ctx.beginPath();
            this.ctx.arc(ghost.x * this.gridSize + this.gridSize/2, 
                        ghost.y * this.gridSize + this.gridSize/2, 
                        this.gridSize/2 - 2, 0, 2 * Math.PI);
            this.ctx.fill();
        });
        
        // Draw Pacman
        this.ctx.fillStyle = '#FFFF00';
        this.ctx.beginPath();
        this.ctx.arc(this.pacman.x * this.gridSize + this.gridSize/2, 
                    this.pacman.y * this.gridSize + this.gridSize/2, 
                    this.gridSize/2 - 2, 0, 2 * Math.PI);
        this.ctx.fill();
    }

    updateDisplay() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('lives').textContent = this.lives;
        document.getElementById('level').textContent = this.level;
    }

    endGame() {
        this.gameOver = true;
        this.gameRunning = false;
        document.getElementById('game-status').textContent = `Game Over! Final Score: ${this.score}`;
        
        // Update high score
        if (parent && parent.updateGameScore) {
            const isHighScore = parent.updateGameScore('pacman', this.score);
            if (isHighScore) {
                setTimeout(() => alert('New High Score!'), 100);
            }
        }
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            if (!this.gameRunning) return;
            
            switch (e.key) {
                case 'ArrowUp': this.pacman.nextDirection = 'up'; break;
                case 'ArrowDown': this.pacman.nextDirection = 'down'; break;
                case 'ArrowLeft': this.pacman.nextDirection = 'left'; break;
                case 'ArrowRight': this.pacman.nextDirection = 'right'; break;
                case ' ': this.togglePause(); break;
            }
            e.preventDefault();
        });
    }

    setupMobileControls() {
        const upBtn = document.getElementById('up');
        const downBtn = document.getElementById('down');
        const leftBtn = document.getElementById('left');
        const rightBtn = document.getElementById('right');
        const pauseBtn = document.getElementById('pause-btn');
        
        if (upBtn) upBtn.addEventListener('touchstart', (e) => { e.preventDefault(); this.pacman.nextDirection = 'up'; });
        if (downBtn) downBtn.addEventListener('touchstart', (e) => { e.preventDefault(); this.pacman.nextDirection = 'down'; });
        if (leftBtn) leftBtn.addEventListener('touchstart', (e) => { e.preventDefault(); this.pacman.nextDirection = 'left'; });
        if (rightBtn) rightBtn.addEventListener('touchstart', (e) => { e.preventDefault(); this.pacman.nextDirection = 'right'; });
        if (pauseBtn) pauseBtn.addEventListener('touchstart', (e) => { e.preventDefault(); this.togglePause(); });
        
        // Also add click events as fallback
        if (upBtn) upBtn.addEventListener('click', () => this.pacman.nextDirection = 'up');
        if (downBtn) downBtn.addEventListener('click', () => this.pacman.nextDirection = 'down');
        if (leftBtn) leftBtn.addEventListener('click', () => this.pacman.nextDirection = 'left');
        if (rightBtn) rightBtn.addEventListener('click', () => this.pacman.nextDirection = 'right');
        if (pauseBtn) pauseBtn.addEventListener('click', () => this.togglePause());
    }

    togglePause() {
        this.gamePaused = !this.gamePaused;
        const status = this.gamePaused ? 'Game Paused - Press Space to Continue' : 
                      'Use arrow keys to move Pacman. Collect all dots and avoid ghosts!';
        document.getElementById('game-status').textContent = status;
    }

    gameLoop() {
        this.update();
        this.render();
        // Moderate speed for better gameplay
        setTimeout(() => requestAnimationFrame(() => this.gameLoop()), 100); // Faster gameplay
    }

    start() {
        this.gameRunning = true;
        this.gameOver = false;
        this.updateDisplay();
        document.getElementById('game-status').textContent = 
            'Use arrow keys to move Pacman. Collect all dots and avoid ghosts!';
    }
}

// Global functions
let game;

function startNewGame() {
    game = new PacmanGame();
    game.start();
}

function togglePause() {
    if (game) {
        game.togglePause();
    }
}

function goHome() {
    window.location.href = '../../index.html';
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
    game = new PacmanGame();
    game.start();
});
