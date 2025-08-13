class EndlessSurfer {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Game state
        this.gameRunning = false;
        this.gamePaused = false;
        this.gameOver = false;
        this.score = 0;
        this.distance = 0;
        this.speed = 2;
        this.frameCount = 0;
        this.lastObstacleSpawn = 0;
        this.obstacleSpawnDelay = 120; // Frames between obstacles (2 seconds at 60fps)
        
        // Surfer properties
        this.surfer = {
            x: 100,
            y: this.canvas.height - 150,
            width: 40,
            height: 60,
            velocityY: 0,
            jumping: false,
            grounded: true,
            color: '#FFD700'
        };
        
        // Game objects
        this.obstacles = [];
        this.collectibles = [];
        this.particles = [];
        this.waves = [];
        
        // Wave animation
        this.waveOffset = 0;
        
        // Controls
        this.keys = {};
        
        this.setupEventListeners();
        this.setupMobileControls();
        this.initializeWaves();
        this.gameLoop();
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
            
            if (e.key === ' ' || e.key === 'w' || e.key === 'ArrowUp') {
                this.jump();
                e.preventDefault();
            }
            
            if (e.key.toLowerCase() === 'p') {
                this.togglePause();
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });
    }

    setupMobileControls() {
        const leftBtn = document.getElementById('move-left');
        const rightBtn = document.getElementById('move-right');
        const jumpBtn = document.getElementById('jump');
        const pauseBtn = document.getElementById('pause-btn');
        
        if (leftBtn) {
            leftBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.keys['a'] = true;
                this.keys['arrowleft'] = true;
            });
            leftBtn.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.keys['a'] = false;
                this.keys['arrowleft'] = false;
            });
        }
        
        if (rightBtn) {
            rightBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.keys['d'] = true;
                this.keys['arrowright'] = true;
            });
            rightBtn.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.keys['d'] = false;
                this.keys['arrowright'] = false;
            });
        }
        
        if (jumpBtn) {
            jumpBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.jump();
            });
        }
        
        if (pauseBtn) {
            pauseBtn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.togglePause();
            });
        }
        
        // Also add click events as fallback
        if (leftBtn) {
            leftBtn.addEventListener('mousedown', () => {
                this.keys['a'] = true;
                this.keys['arrowleft'] = true;
            });
            leftBtn.addEventListener('mouseup', () => {
                this.keys['a'] = false;
                this.keys['arrowleft'] = false;
            });
        }
        
        if (rightBtn) {
            rightBtn.addEventListener('mousedown', () => {
                this.keys['d'] = true;
                this.keys['arrowright'] = true;
            });
            rightBtn.addEventListener('mouseup', () => {
                this.keys['d'] = false;
                this.keys['arrowright'] = false;
            });
        }
        
        if (jumpBtn) jumpBtn.addEventListener('click', () => this.jump());
        if (pauseBtn) pauseBtn.addEventListener('click', () => this.togglePause());
    }

    initializeWaves() {
        // Create wave pattern
        for (let i = 0; i < 20; i++) {
            this.waves.push({
                x: i * 50,
                baseY: this.canvas.height - 50,
                amplitude: 20,
                frequency: 0.02,
                offset: i * 0.5
            });
        }
    }

    jump() {
        if (!this.gameRunning || this.gamePaused) return;
        
        if (this.surfer.grounded) {
            this.surfer.velocityY = -15;
            this.surfer.jumping = true;
            this.surfer.grounded = false;
        }
    }

    updateSurfer() {
        // Handle horizontal movement
        if (this.keys['a'] || this.keys['arrowleft']) {
            this.surfer.x = Math.max(50, this.surfer.x - 5);
        }
        if (this.keys['d'] || this.keys['arrowright']) {
            this.surfer.x = Math.min(this.canvas.width - this.surfer.width - 50, this.surfer.x + 5);
        }
        
        // Handle vertical movement and gravity
        this.surfer.velocityY += 0.8; // Gravity
        this.surfer.y += this.surfer.velocityY;
        
        // Ground collision
        const groundY = this.canvas.height - 150;
        if (this.surfer.y >= groundY) {
            this.surfer.y = groundY;
            this.surfer.velocityY = 0;
            this.surfer.jumping = false;
            this.surfer.grounded = true;
        }
    }

    spawnObstacles() {
        // Only spawn if enough time has passed since last obstacle
        if (this.frameCount - this.lastObstacleSpawn >= this.obstacleSpawnDelay) {
            const types = ['rock', 'log', 'shark'];
            const type = types[Math.floor(Math.random() * types.length)];
            
            let obstacle = {
                x: this.canvas.width,
                width: 40,
                height: 40,
                type: type,
                color: this.getObstacleColor(type)
            };
            
            // Random Y position with different lanes
            const lanes = [
                this.canvas.height - 150 - 50,  // Top lane
                this.canvas.height - 150 - 40,  // Middle-top lane
                this.canvas.height - 150 - 30,  // Middle lane
                this.canvas.height - 150 - 40   // Ground lane
            ];
            
            // Set position and size based on type
            switch (type) {
                case 'rock':
                    obstacle.y = lanes[Math.floor(Math.random() * lanes.length)];
                    obstacle.width = 45;
                    obstacle.height = 45;
                    break;
                case 'log':
                    obstacle.y = lanes[Math.floor(Math.random() * (lanes.length - 1))]; // Not in lowest lane
                    obstacle.width = 70;
                    obstacle.height = 25;
                    break;
                case 'shark':
                    obstacle.y = this.canvas.height - 120 - obstacle.height + Math.random() * 30; // Random water depth
                    obstacle.width = 55;
                    obstacle.height = 30;
                    break;
            }
            
            this.obstacles.push(obstacle);
            this.lastObstacleSpawn = this.frameCount;
            
            // Gradually decrease spawn delay (increase difficulty)
            if (this.obstacleSpawnDelay > 80) {
                this.obstacleSpawnDelay -= 0.5;
            }
        }
    }

    spawnCollectibles() {
        // Spawn coins more frequently
        if (this.frameCount % 90 === 0 && Math.random() < 0.8) { // Increased frequency
            const collectibleTypes = ['coin', 'star', 'heart'];
            const type = collectibleTypes[Math.floor(Math.random() * collectibleTypes.length)];
            
            let collectible = {
                x: this.canvas.width,
                y: this.canvas.height - 200 - Math.random() * 120,
                width: 25,
                height: 25,
                type: type
            };
            
            // Set properties based on type
            switch (type) {
                case 'coin':
                    collectible.color = '#FFD700';
                    collectible.points = 50;
                    break;
                case 'star':
                    collectible.color = '#FF69B4';
                    collectible.points = 100;
                    collectible.width = 30;
                    collectible.height = 30;
                    break;
                case 'heart':
                    collectible.color = '#FF0000';
                    collectible.points = 200;
                    collectible.width = 28;
                    collectible.height = 28;
                    break;
            }
            
            this.collectibles.push(collectible);
        }
    }

    getObstacleColor(type) {
        switch (type) {
            case 'rock': return '#8B4513';
            case 'log': return '#DEB887';
            case 'shark': return '#696969';
            default: return '#FF0000';
        }
    }

    updateObstacles() {
        // Move obstacles
        this.obstacles.forEach(obstacle => {
            obstacle.x -= this.speed;
        });
        
        // Remove off-screen obstacles
        this.obstacles = this.obstacles.filter(obstacle => obstacle.x + obstacle.width > 0);
    }

    updateCollectibles() {
        // Move collectibles
        this.collectibles.forEach(collectible => {
            collectible.x -= this.speed;
            collectible.y += Math.sin(this.frameCount * 0.1) * 0.5; // Floating animation
        });
        
        // Remove off-screen collectibles
        this.collectibles = this.collectibles.filter(collectible => collectible.x + collectible.width > 0);
    }

    checkCollisions() {
        // Check obstacle collisions
        this.obstacles.forEach(obstacle => {
            if (this.isColliding(this.surfer, obstacle)) {
                this.endGame();
            }
        });
        
        // Check collectible collisions
        this.collectibles = this.collectibles.filter(collectible => {
            if (this.isColliding(this.surfer, collectible)) {
                this.score += collectible.points || 50;
                this.createParticles(collectible.x, collectible.y, collectible.color);
                
                // Special effects for different collectibles
                if (collectible.type === 'star') {
                    // Star gives speed boost temporarily
                    this.createParticles(collectible.x, collectible.y, '#FFFFFF');
                } else if (collectible.type === 'heart') {
                    // Heart gives big score bonus
                    this.createParticles(collectible.x, collectible.y, '#FFB6C1');
                }
                
                return false; // Remove collected item
            }
            return true;
        });
    }

    isColliding(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }

    createParticles(x, y, color) {
        for (let i = 0; i < 8; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 8,
                vy: (Math.random() - 0.5) * 8,
                color: color,
                life: 30,
                maxLife: 30
            });
        }
    }

    updateParticles() {
        this.particles.forEach(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy += 0.2; // Gravity
            particle.life--;
        });
        
        this.particles = this.particles.filter(particle => particle.life > 0);
    }

    updateWaves() {
        this.waveOffset += 0.1;
        
        this.waves.forEach(wave => {
            wave.x -= this.speed * 0.5; // Waves move slower than obstacles
            if (wave.x < -50) {
                wave.x = this.canvas.width + 50;
            }
        });
    }

    updateGameLogic() {
        if (!this.gameRunning || this.gamePaused) return;
        
        this.frameCount++;
        this.distance += this.speed;
        this.score += 1;
        
        // Increase speed gradually (slower progression)
        if (this.frameCount % 600 === 0) { // Increased from 300 to 600 frames
            this.speed += 0.3; // Reduced from 0.5 to 0.3
        }
        
        this.updateSurfer();
        this.spawnObstacles();
        this.spawnCollectibles();
        this.updateObstacles();
        this.updateCollectibles();
        this.updateParticles();
        this.updateWaves();
        this.checkCollisions();
        this.updateDisplay();
    }

    render() {
        // Clear canvas with gradient background
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(0.7, '#00CED1');
        gradient.addColorStop(1, '#006994');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw waves
        this.drawWaves();
        
        // Draw surfer
        this.drawSurfer();
        
        // Draw obstacles
        this.obstacles.forEach(obstacle => this.drawObstacle(obstacle));
        
        // Draw collectibles
        this.collectibles.forEach(collectible => this.drawCollectible(collectible));
        
        // Draw particles
        this.particles.forEach(particle => this.drawParticle(particle));
        
        // Draw water surface
        this.drawWaterSurface();
    }

    drawWaves() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.lineWidth = 2;
        
        for (let i = 0; i < 3; i++) {
            this.ctx.beginPath();
            const y = this.canvas.height - 100 + i * 30;
            
            for (let x = 0; x <= this.canvas.width; x += 5) {
                const waveY = y + Math.sin((x + this.waveOffset * (i + 1)) * 0.01) * (10 - i * 2);
                if (x === 0) {
                    this.ctx.moveTo(x, waveY);
                } else {
                    this.ctx.lineTo(x, waveY);
                }
            }
            this.ctx.stroke();
        }
    }

    drawWaterSurface() {
        // Draw water surface
        this.ctx.fillStyle = 'rgba(0, 100, 200, 0.3)';
        this.ctx.fillRect(0, this.canvas.height - 100, this.canvas.width, 100);
    }

    drawSurfer() {
        this.ctx.fillStyle = this.surfer.color;
        
        // Draw surfboard
        this.ctx.fillStyle = '#8B4513';
        this.ctx.fillRect(this.surfer.x - 10, this.surfer.y + this.surfer.height - 10, 
                         this.surfer.width + 20, 8);
        
        // Draw surfer body
        this.ctx.fillStyle = this.surfer.color;
        this.ctx.fillRect(this.surfer.x, this.surfer.y, this.surfer.width, this.surfer.height);
        
        // Draw head
        this.ctx.beginPath();
        this.ctx.arc(this.surfer.x + this.surfer.width/2, this.surfer.y - 10, 15, 0, 2 * Math.PI);
        this.ctx.fill();
        
        // Add simple face
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(this.surfer.x + this.surfer.width/2 - 3, this.surfer.y - 12, 2, 2);
        this.ctx.fillRect(this.surfer.x + this.surfer.width/2 + 1, this.surfer.y - 12, 2, 2);
    }

    drawObstacle(obstacle) {
        this.ctx.fillStyle = obstacle.color;
        
        switch (obstacle.type) {
            case 'rock':
                // Draw rock as polygon
                this.ctx.beginPath();
                this.ctx.moveTo(obstacle.x + obstacle.width/2, obstacle.y);
                this.ctx.lineTo(obstacle.x + obstacle.width, obstacle.y + obstacle.height/2);
                this.ctx.lineTo(obstacle.x + obstacle.width/2, obstacle.y + obstacle.height);
                this.ctx.lineTo(obstacle.x, obstacle.y + obstacle.height/2);
                this.ctx.closePath();
                this.ctx.fill();
                break;
            case 'log':
                // Draw log as rounded rectangle
                this.ctx.beginPath();
                this.ctx.roundRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height, 10);
                this.ctx.fill();
                break;
            case 'shark':
                // Draw shark as triangle
                this.ctx.beginPath();
                this.ctx.moveTo(obstacle.x, obstacle.y + obstacle.height);
                this.ctx.lineTo(obstacle.x + obstacle.width, obstacle.y + obstacle.height/2);
                this.ctx.lineTo(obstacle.x + obstacle.width/2, obstacle.y);
                this.ctx.closePath();
                this.ctx.fill();
                break;
            default:
                this.ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
        }
    }

    drawCollectible(collectible) {
        const centerX = collectible.x + collectible.width/2;
        const centerY = collectible.y + collectible.height/2;
        
        switch (collectible.type) {
            case 'coin':
                // Draw coin with glow effect
                const gradient = this.ctx.createRadialGradient(
                    centerX, centerY, 0,
                    centerX, centerY, collectible.width
                );
                gradient.addColorStop(0, '#FFFF00');
                gradient.addColorStop(0.7, '#FFD700');
                gradient.addColorStop(1, '#FFA500');
                
                this.ctx.fillStyle = gradient;
                this.ctx.beginPath();
                this.ctx.arc(centerX, centerY, collectible.width/2, 0, 2 * Math.PI);
                this.ctx.fill();
                
                // Add shine effect
                this.ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
                this.ctx.beginPath();
                this.ctx.arc(centerX - 5, centerY - 5, 5, 0, 2 * Math.PI);
                this.ctx.fill();
                break;
                
            case 'star':
                // Draw star shape
                this.ctx.fillStyle = collectible.color;
                this.ctx.beginPath();
                const spikes = 5;
                const outerRadius = collectible.width/2;
                const innerRadius = outerRadius * 0.5;
                
                for (let i = 0; i < spikes * 2; i++) {
                    const radius = i % 2 === 0 ? outerRadius : innerRadius;
                    const angle = (i * Math.PI) / spikes;
                    const x = centerX + Math.cos(angle) * radius;
                    const y = centerY + Math.sin(angle) * radius;
                    
                    if (i === 0) this.ctx.moveTo(x, y);
                    else this.ctx.lineTo(x, y);
                }
                this.ctx.closePath();
                this.ctx.fill();
                break;
                
            case 'heart':
                // Draw heart shape
                this.ctx.fillStyle = collectible.color;
                const heartSize = collectible.width/2;
                this.ctx.beginPath();
                this.ctx.moveTo(centerX, centerY + heartSize/2);
                this.ctx.bezierCurveTo(centerX - heartSize, centerY - heartSize/2, 
                                     centerX - heartSize, centerY + heartSize/3, 
                                     centerX, centerY + heartSize);
                this.ctx.bezierCurveTo(centerX + heartSize, centerY + heartSize/3, 
                                     centerX + heartSize, centerY - heartSize/2, 
                                     centerX, centerY + heartSize/2);
                this.ctx.fill();
                break;
                
            default:
                // Fallback to circle
                this.ctx.fillStyle = collectible.color;
                this.ctx.beginPath();
                this.ctx.arc(centerX, centerY, collectible.width/2, 0, 2 * Math.PI);
                this.ctx.fill();
        }
    }

    drawParticle(particle) {
        const alpha = particle.life / particle.maxLife;
        this.ctx.fillStyle = particle.color.replace(')', `, ${alpha})`).replace('rgb', 'rgba');
        this.ctx.beginPath();
        this.ctx.arc(particle.x, particle.y, 3, 0, 2 * Math.PI);
        this.ctx.fill();
    }

    updateDisplay() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('distance').textContent = Math.floor(this.distance / 10) + 'm';
        document.getElementById('speed').textContent = this.speed.toFixed(1) + 'x';
    }

    endGame() {
        this.gameOver = true;
        this.gameRunning = false;
        
        // Show game over screen
        document.getElementById('final-score').textContent = `Score: ${this.score} | Distance: ${Math.floor(this.distance / 10)}m`;
        document.getElementById('game-overlay').style.display = 'flex';
        
        // Update high score
        if (parent && parent.updateGameScore) {
            const isHighScore = parent.updateGameScore('surfer', this.score);
            if (isHighScore) {
                setTimeout(() => alert('New High Score!'), 100);
            }
        }
    }

    togglePause() {
        if (!this.gameRunning) return;
        
        this.gamePaused = !this.gamePaused;
        const status = this.gamePaused ? 'Game Paused - Press P to Continue' : 
                      'Use arrow keys or WASD to dodge obstacles. Survive as long as you can!';
        document.getElementById('game-status').textContent = status;
    }

    start() {
        this.gameRunning = true;
        this.gameOver = false;
        this.gamePaused = false;
        this.score = 0;
        this.distance = 0;
        this.speed = 2;
        this.frameCount = 0;
        this.lastObstacleSpawn = 0;
        this.obstacleSpawnDelay = 120; // Reset spawn delay
        
        // Reset surfer
        this.surfer.x = 100;
        this.surfer.y = this.canvas.height - 150;
        this.surfer.velocityY = 0;
        this.surfer.jumping = false;
        this.surfer.grounded = true;
        
        // Clear arrays
        this.obstacles = [];
        this.collectibles = [];
        this.particles = [];
        
        // Hide game over screen
        document.getElementById('game-overlay').style.display = 'none';
        
        this.updateDisplay();
        document.getElementById('game-status').textContent = 
            'Use arrow keys or WASD to dodge obstacles. Survive as long as you can!';
    }

    gameLoop() {
        this.updateGameLogic();
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
}

// Global functions
let game;

function startNewGame() {
    game = new EndlessSurfer();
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
    game = new EndlessSurfer();
    game.start();
});
