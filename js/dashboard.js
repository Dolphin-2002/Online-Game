// Dashboard JavaScript
class GameHub {
    constructor() {
        this.scores = this.loadScores();
        this.updateScoreDisplays();
    }

    loadScores() {
        const savedScores = localStorage.getItem('gameHubScores');
        return savedScores ? JSON.parse(savedScores) : {
            minesweeper: 0,
            pacman: 0,
            surfer: 0
        };
    }

    updateScoreDisplays() {
        document.getElementById('minesweeper-score').textContent = this.scores.minesweeper;
        document.getElementById('pacman-score').textContent = this.scores.pacman;
        document.getElementById('surfer-score').textContent = this.scores.surfer;
    }

    updateScore(game, score) {
        if (score > this.scores[game]) {
            this.scores[game] = score;
            localStorage.setItem('gameHubScores', JSON.stringify(this.scores));
            this.updateScoreDisplays();
            return true; // New high score
        }
        return false;
    }
}

// Navigate to game function
function navigateToGame(gameName) {
    const gameUrls = {
        minesweeper: 'games/minesweeper/minesweeper.html',
        pacman: 'games/pacman/pacman.html',
        surfer: 'games/surfer/surfer.html'
    };
    
    if (gameUrls[gameName]) {
        window.location.href = gameUrls[gameName];
    }
}

// Initialize the dashboard when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.gameHub = new GameHub();
});

// Global function to update scores from games
window.updateGameScore = function(game, score) {
    return window.gameHub.updateScore(game, score);
};
