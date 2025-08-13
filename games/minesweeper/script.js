class Minesweeper {
    constructor() {
        this.board = [];
        this.gameOver = false;
        this.gameWon = false;
        this.score = 0;
        this.startTime = null;
        this.timerInterval = null;
        this.difficulties = {
            easy: { rows: 9, cols: 9, mines: 10 },
            medium: { rows: 16, cols: 16, mines: 40 },
            hard: { rows: 30, cols: 16, mines: 99 }
        };
        this.currentDifficulty = 'easy';
        this.revealedCount = 0;
        this.mobileMode = 'reveal'; // 'reveal' or 'flag'
        
        this.initializeGame();
        this.setupMobileControls();
    }

    initializeGame() {
        this.resetGame();
        this.createBoard();
        this.renderBoard();
    }

    resetGame() {
        this.board = [];
        this.gameOver = false;
        this.gameWon = false;
        this.score = 0;
        this.startTime = null;
        this.revealedCount = 0;
        this.clearTimer();
        this.updateScore();
        this.updateStatus("Click on cells to reveal them. Right-click to flag mines!");
    }

    createBoard() {
        const config = this.difficulties[this.currentDifficulty];
        this.rows = config.rows;
        this.cols = config.cols;
        this.mineCount = config.mines;

        // Initialize empty board
        for (let row = 0; row < this.rows; row++) {
            this.board[row] = [];
            for (let col = 0; col < this.cols; col++) {
                this.board[row][col] = {
                    isMine: false,
                    isRevealed: false,
                    isFlagged: false,
                    neighborMines: 0
                };
            }
        }

        // Place mines randomly
        this.placeMines();
        this.calculateNeighbors();
        
        document.getElementById('mines-count').textContent = this.mineCount;
    }

    placeMines() {
        let minesPlaced = 0;
        while (minesPlaced < this.mineCount) {
            const row = Math.floor(Math.random() * this.rows);
            const col = Math.floor(Math.random() * this.cols);
            
            if (!this.board[row][col].isMine) {
                this.board[row][col].isMine = true;
                minesPlaced++;
            }
        }
    }

    calculateNeighbors() {
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                if (!this.board[row][col].isMine) {
                    this.board[row][col].neighborMines = this.countNeighborMines(row, col);
                }
            }
        }
    }

    countNeighborMines(row, col) {
        let count = 0;
        for (let r = row - 1; r <= row + 1; r++) {
            for (let c = col - 1; c <= col + 1; c++) {
                if (r >= 0 && r < this.rows && c >= 0 && c < this.cols) {
                    if (this.board[r][c].isMine) count++;
                }
            }
        }
        return count;
    }

    renderBoard() {
        const gameBoard = document.getElementById('game-board');
        gameBoard.innerHTML = '';
        gameBoard.style.gridTemplateColumns = `repeat(${this.cols}, 1fr)`;
        gameBoard.style.gridTemplateRows = `repeat(${this.rows}, 1fr)`;

        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                
                cell.addEventListener('click', (e) => this.handleCellClick(e, row, col));
                cell.addEventListener('contextmenu', (e) => this.handleRightClick(e, row, col));
                cell.addEventListener('touchstart', (e) => this.handleTouchStart(e, row, col));
                
                gameBoard.appendChild(cell);
            }
        }
    }

    setupMobileControls() {
        const revealBtn = document.getElementById('reveal-mode');
        const flagBtn = document.getElementById('flag-mode');
        
        if (revealBtn && flagBtn) {
            revealBtn.addEventListener('click', () => {
                this.mobileMode = 'reveal';
                revealBtn.classList.add('active');
                flagBtn.classList.remove('active');
            });
            
            flagBtn.addEventListener('click', () => {
                this.mobileMode = 'flag';
                flagBtn.classList.add('active');
                revealBtn.classList.remove('active');
            });
            
            // Set initial state
            revealBtn.classList.add('active');
        }
    }

    handleTouchStart(e, row, col) {
        e.preventDefault();
        if (this.gameOver || this.gameWon) return;
        
        if (this.mobileMode === 'reveal') {
            this.handleCellClick(e, row, col);
        } else {
            this.handleRightClick(e, row, col);
        }
    }

    handleCellClick(e, row, col) {
        e.preventDefault();
        if (this.gameOver || this.gameWon) return;
        
        const cell = this.board[row][col];
        if (cell.isRevealed || cell.isFlagged) return;

        if (!this.startTime) {
            this.startTime = Date.now();
            this.startTimer();
        }

        this.revealCell(row, col);
        this.updateDisplay();
    }

    handleRightClick(e, row, col) {
        e.preventDefault();
        if (this.gameOver || this.gameWon) return;
        
        const cell = this.board[row][col];
        if (cell.isRevealed) return;

        cell.isFlagged = !cell.isFlagged;
        this.updateDisplay();
    }

    revealCell(row, col) {
        const cell = this.board[row][col];
        if (cell.isRevealed || cell.isFlagged) return;

        cell.isRevealed = true;
        this.revealedCount++;

        if (cell.isMine) {
            this.gameOver = true;
            this.endGame(false);
            return;
        }

        // Calculate score
        this.score += 10;

        // If cell has no neighboring mines, reveal neighbors
        if (cell.neighborMines === 0) {
            for (let r = row - 1; r <= row + 1; r++) {
                for (let c = col - 1; c <= col + 1; c++) {
                    if (r >= 0 && r < this.rows && c >= 0 && c < this.cols) {
                        this.revealCell(r, c);
                    }
                }
            }
        }

        // Check for win condition
        const totalCells = this.rows * this.cols;
        if (this.revealedCount === totalCells - this.mineCount) {
            this.gameWon = true;
            this.endGame(true);
        }
    }

    updateDisplay() {
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                const cellElement = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
                const cell = this.board[row][col];

                cellElement.className = 'cell';

                if (cell.isFlagged) {
                    cellElement.classList.add('flagged');
                    cellElement.textContent = '🚩';
                } else if (cell.isRevealed) {
                    cellElement.classList.add('revealed');
                    if (cell.isMine) {
                        cellElement.classList.add('mine');
                        cellElement.textContent = '💣';
                    } else if (cell.neighborMines > 0) {
                        cellElement.textContent = cell.neighborMines;
                        cellElement.classList.add(`number-${cell.neighborMines}`);
                    }
                } else {
                    cellElement.textContent = '';
                }
            }
        }

        this.updateScore();
    }

    endGame(won) {
        this.clearTimer();
        
        if (won) {
            const timeBonus = Math.max(0, 300 - Math.floor((Date.now() - this.startTime) / 1000)) * 5;
            this.score += timeBonus;
            this.updateStatus(`🎉 You won! Final Score: ${this.score}`);
            
            // Check for high score
            if (parent && parent.updateGameScore) {
                const isHighScore = parent.updateGameScore('minesweeper', this.score);
                if (isHighScore) {
                    setTimeout(() => alert('New High Score!'), 100);
                }
            }
        } else {
            // Reveal all mines
            for (let row = 0; row < this.rows; row++) {
                for (let col = 0; col < this.cols; col++) {
                    if (this.board[row][col].isMine) {
                        this.board[row][col].isRevealed = true;
                    }
                }
            }
            this.updateStatus(`💥 Game Over! Score: ${this.score}`);
        }
        
        this.updateDisplay();
    }

    updateScore() {
        document.getElementById('score').textContent = this.score;
    }

    updateStatus(message) {
        document.getElementById('game-status').textContent = message;
    }

    startTimer() {
        this.timerInterval = setInterval(() => {
            const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
            const minutes = Math.floor(elapsed / 60).toString().padStart(2, '0');
            const seconds = (elapsed % 60).toString().padStart(2, '0');
            document.getElementById('timer').textContent = `${minutes}:${seconds}`;
        }, 1000);
    }

    clearTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    changeDifficulty(difficulty) {
        this.currentDifficulty = difficulty;
        this.initializeGame();
    }
}

// Global functions
let game;

function startNewGame() {
    game = new Minesweeper();
}

function changeDifficulty() {
    const difficulty = document.getElementById('difficulty').value;
    game.changeDifficulty(difficulty);
}

function goHome() {
    window.location.href = '../../index.html';
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
    game = new Minesweeper();
});
