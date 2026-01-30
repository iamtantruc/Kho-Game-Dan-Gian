document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const canvas = document.getElementById('game-canvas');
    const ctx = canvas.getContext('2d');
    const scoreElement = document.getElementById('score');
    const lengthElement = document.getElementById('length');
    const speedElement = document.getElementById('speed');
    const timerElement = document.getElementById('timer');
    const highScoreElement = document.getElementById('high-score');
    const foodCountElement = document.getElementById('food-count');
    const gameOverCountElement = document.getElementById('game-over-count');
    const startBtn = document.getElementById('start-btn');
    const pauseBtn = document.getElementById('pause-btn');
    const powerupBtn = document.getElementById('powerup-btn');
    const resetBtn = document.getElementById('reset-btn');
    const difficultyButtons = document.querySelectorAll('.difficulty-btn');
    const overlay = document.getElementById('game-overlay');
    const overlayTitle = document.getElementById('overlay-title');
    const overlayMessage = document.getElementById('overlay-message');
    const overlayBtn = document.getElementById('overlay-btn');
    const resultModal = document.getElementById('result-modal');
    const resultTitle = document.getElementById('result-title');
    const resultScore = document.getElementById('result-score');
    const resultLength = document.getElementById('result-length');
    const resultTime = document.getElementById('result-time');
    const rankElement = document.getElementById('rank');
    const rankProgress = document.getElementById('rank-progress');
    const achievementList = document.getElementById('achievement-list');
    const playAgainBtn = document.getElementById('play-again-btn');
    const shareBtn = document.getElementById('share-btn');
    const newGameBtn = document.getElementById('new-game-btn');
    const notification = document.getElementById('notification');
    const notificationContent = notification.querySelector('.notification-content');
    
    // Mobile controls
    const upBtn = document.getElementById('up-btn');
    const downBtn = document.getElementById('down-btn');
    const leftBtn = document.getElementById('left-btn');
    const rightBtn = document.getElementById('right-btn');
    
    // Game constants
    const GRID_SIZE = 25;
    const GRID_WIDTH = Math.floor(canvas.width / GRID_SIZE);
    const GRID_HEIGHT = Math.floor(canvas.height / GRID_SIZE);
    
    // Game variables
    let snake = [];
    let food = {};
    let gems = [];
    let direction = 'right';
    let nextDirection = 'right';
    let gameSpeed = 150;
    let baseSpeed = 150;
    let score = 0;
    let highScore = localStorage.getItem('snakeHighScore') ? parseInt(localStorage.getItem('snakeHighScore')) : 0;
    let foodEaten = localStorage.getItem('snakeFoodEaten') ? parseInt(localStorage.getItem('snakeFoodEaten')) : 0;
    let gameOverCount = localStorage.getItem('snakeGameOverCount') ? parseInt(localStorage.getItem('snakeGameOverCount')) : 0;
    let gameRunning = false;
    let gamePaused = false;
    let gameLoop;
    let gameTimer = 0;
    let timerInterval;
    let isInvincible = false;
    let invincibleTimer = 0;
    let powerups = 3;
    
    // Initialize game
    function initGame() {
        // Initialize snake
        snake = [
            {x: 5, y: Math.floor(GRID_HEIGHT / 2), color: '#22c55e'},
            {x: 4, y: Math.floor(GRID_HEIGHT / 2), color: '#16a34a'},
            {x: 3, y: Math.floor(GRID_HEIGHT / 2), color: '#15803d'}
        ];
        
        // Generate food
        generateFood();
        
        // Generate gems
        gems = [];
        generateGems();
        
        // Reset variables
        direction = 'right';
        nextDirection = 'right';
        score = 0;
        gameTimer = 0;
        isInvincible = false;
        invincibleTimer = 0;
        powerups = 3;
        
        // Update UI
        updateUI();
        
        // Draw initial state
        drawGame();
        
        // Show overlay
        showOverlay('SẴN SÀNG?', 'Chọn độ khó và nhấn BẮT ĐẦU', 'BẮT ĐẦU');
    }
    
    // Generate food at random position
    function generateFood() {
        let foodOnSnake = true;
        let foodOnGem = true;
        
        while (foodOnSnake || foodOnGem) {
            food = {
                x: Math.floor(Math.random() * GRID_WIDTH),
                y: Math.floor(Math.random() * GRID_HEIGHT),
                type: Math.random() > 0.8 ? 'special' : 'normal', // 20% chance for special food
                rotation: 0
            };
            
            // Check if food is on snake
            foodOnSnake = snake.some(segment => segment.x === food.x && segment.y === food.y);
            
            // Check if food is on gem
            foodOnGem = gems.some(gem => gem.x === food.x && gem.y === food.y);
        }
    }
    
    // Generate gems
    function generateGems() {
        const gemCount = 2 + Math.floor(score / 100);
        
        for (let i = 0; i < gemCount; i++) {
            let gemOnSnake = true;
            let gemOnFood = true;
            let gemOnOtherGem = true;
            
            while (gemOnSnake || gemOnFood || gemOnOtherGem) {
                const gem = {
                    x: Math.floor(Math.random() * GRID_WIDTH),
                    y: Math.floor(Math.random() * GRID_HEIGHT),
                    color: getRandomGemColor(),
                    collected: false,
                    rotation: 0
                };
                
                // Check if gem is on snake
                gemOnSnake = snake.some(segment => segment.x === gem.x && segment.y === gem.y);
                
                // Check if gem is on food
                gemOnFood = (food.x === gem.x && food.y === gem.y);
                
                // Check if gem is on other gem
                gemOnOtherGem = gems.some(g => g.x === gem.x && g.y === gem.y);
                
                if (!gemOnSnake && !gemOnFood && !gemOnOtherGem) {
                    gems.push(gem);
                    break;
                }
            }
        }
    }
    
    // Get random gem color
    function getRandomGemColor() {
        const colors = ['#fbbf24', '#8b5cf6', '#0ea5e9', '#ef4444'];
        return colors[Math.floor(Math.random() * colors.length)];
    }
    
    // Draw game
    function drawGame() {
        // Clear canvas with gradient background
        const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        gradient.addColorStop(0, '#0c4a6e');
        gradient.addColorStop(1, '#1e3a8a');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw grid
        drawGrid();
        
        // Draw gems
        drawGems();
        
        // Draw food
        drawFood();
        
        // Draw snake
        drawSnake();
        
        // Draw powerup status
        drawPowerupStatus();
        
        // Draw invincibility effect
        if (isInvincible) {
            drawInvincibilityEffect();
        }
        
        // Draw border
        drawBorder();
    }
    
    // Draw grid
    function drawGrid() {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.lineWidth = 1;
        
        // Draw vertical lines
        for (let x = 0; x <= canvas.width; x += GRID_SIZE) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
            ctx.stroke();
        }
        
        // Draw horizontal lines
        for (let y = 0; y <= canvas.height; y += GRID_SIZE) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
        }
    }
    
    // Draw snake
    function drawSnake() {
        snake.forEach((segment, index) => {
            const x = segment.x * GRID_SIZE;
            const y = segment.y * GRID_SIZE;
            
            // Draw segment with gradient
            const gradient = ctx.createLinearGradient(x, y, x + GRID_SIZE, y + GRID_SIZE);
            
            if (index === 0) {
                // Head gradient
                gradient.addColorStop(0, '#22c55e');
                gradient.addColorStop(1, '#16a34a');
            } else {
                // Body gradient
                const intensity = Math.max(0.3, 1 - index / snake.length);
                gradient.addColorStop(0, `rgba(34, 197, 94, ${intensity})`);
                gradient.addColorStop(1, `rgba(22, 163, 74, ${intensity * 0.8})`);
            }
            
            ctx.fillStyle = gradient;
            ctx.fillRect(x, y, GRID_SIZE, GRID_SIZE);
            
            // Draw segment border
            ctx.strokeStyle = '#14532d';
            ctx.lineWidth = 2;
            ctx.strokeRect(x, y, GRID_SIZE, GRID_SIZE);
            
            // Draw head details
            if (index === 0) {
                // Draw eyes
                ctx.fillStyle = '#000';
                
                let eye1X, eye1Y, eye2X, eye2Y;
                const eyeSize = GRID_SIZE / 6;
                
                switch(direction) {
                    case 'right':
                        eye1X = x + GRID_SIZE - 8;
                        eye1Y = y + 8;
                        eye2X = x + GRID_SIZE - 8;
                        eye2Y = y + GRID_SIZE - 8;
                        break;
                    case 'left':
                        eye1X = x + 8;
                        eye1Y = y + 8;
                        eye2X = x + 8;
                        eye2Y = y + GRID_SIZE - 8;
                        break;
                    case 'up':
                        eye1X = x + 8;
                        eye1Y = y + 8;
                        eye2X = x + GRID_SIZE - 8;
                        eye2Y = y + 8;
                        break;
                    case 'down':
                        eye1X = x + 8;
                        eye1Y = y + GRID_SIZE - 8;
                        eye2X = x + GRID_SIZE - 8;
                        eye2Y = y + GRID_SIZE - 8;
                        break;
                }
                
                ctx.beginPath();
                ctx.arc(eye1X, eye1Y, eyeSize, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.beginPath();
                ctx.arc(eye2X, eye2Y, eyeSize, 0, Math.PI * 2);
                ctx.fill();
                
                // Draw tongue when moving
                if (Date.now() % 1000 < 500) {
                    ctx.strokeStyle = '#ef4444';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    
                    switch(direction) {
                        case 'right':
                            ctx.moveTo(x + GRID_SIZE, y + GRID_SIZE / 2);
                            ctx.lineTo(x + GRID_SIZE + 5, y + GRID_SIZE / 2);
                            break;
                        case 'left':
                            ctx.moveTo(x, y + GRID_SIZE / 2);
                            ctx.lineTo(x - 5, y + GRID_SIZE / 2);
                            break;
                        case 'up':
                            ctx.moveTo(x + GRID_SIZE / 2, y);
                            ctx.lineTo(x + GRID_SIZE / 2, y - 5);
                            break;
                        case 'down':
                            ctx.moveTo(x + GRID_SIZE / 2, y + GRID_SIZE);
                            ctx.lineTo(x + GRID_SIZE / 2, y + GRID_SIZE + 5);
                            break;
                    }
                    
                    ctx.stroke();
                }
            }
            
            // Add shine effect
            ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
            ctx.fillRect(x + 2, y + 2, GRID_SIZE / 3, GRID_SIZE / 3);
        });
    }
    
    // Draw food
    function drawFood() {
        const x = food.x * GRID_SIZE;
        const y = food.y * GRID_SIZE;
        
        // Animate food rotation
        food.rotation += 0.1;
        
        // Save context for rotation
        ctx.save();
        ctx.translate(x + GRID_SIZE / 2, y + GRID_SIZE / 2);
        ctx.rotate(food.rotation);
        
        if (food.type === 'normal') {
            // Draw apple
            ctx.fillStyle = '#ef4444';
            ctx.beginPath();
            ctx.ellipse(0, 0, GRID_SIZE / 2, GRID_SIZE / 2, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // Draw stem
            ctx.fillStyle = '#78350f';
            ctx.fillRect(-2, -GRID_SIZE / 2, 4, 8);
            
            // Draw highlight
            ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.beginPath();
            ctx.ellipse(-GRID_SIZE / 4, -GRID_SIZE / 4, GRID_SIZE / 6, GRID_SIZE / 6, 0, 0, Math.PI * 2);
            ctx.fill();
        } else {
            // Draw special food (pineapple)
            ctx.fillStyle = '#fbbf24';
            ctx.beginPath();
            ctx.roundRect(-GRID_SIZE / 2, -GRID_SIZE / 2, GRID_SIZE, GRID_SIZE, 5);
            ctx.fill();
            
            // Draw pattern
            ctx.strokeStyle = '#b45309';
            ctx.lineWidth = 2;
            for (let i = -GRID_SIZE / 2; i < GRID_SIZE / 2; i += 5) {
                ctx.beginPath();
                ctx.moveTo(i, -GRID_SIZE / 2);
                ctx.lineTo(i, GRID_SIZE / 2);
                ctx.stroke();
            }
            
            // Draw leaves
            ctx.fillStyle = '#15803d';
            ctx.beginPath();
            ctx.ellipse(0, -GRID_SIZE / 2, GRID_SIZE / 3, GRID_SIZE / 4, 0, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
    }
    
    // Draw gems
    function drawGems() {
        gems.forEach(gem => {
            if (!gem.collected) {
                const x = gem.x * GRID_SIZE;
                const y = gem.y * GRID_SIZE;
                
                // Animate gem rotation
                gem.rotation += 0.05;
                
                ctx.save();
                ctx.translate(x + GRID_SIZE / 2, y + GRID_SIZE / 2);
                ctx.rotate(gem.rotation);
                
                // Draw gem with shine effect
                const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, GRID_SIZE / 2);
                gradient.addColorStop(0, 'white');
                gradient.addColorStop(0.3, gem.color);
                gradient.addColorStop(1, 'rgba(0, 0, 0, 0.5)');
                
                ctx.fillStyle = gradient;
                ctx.beginPath();
                
                // Draw diamond shape
                ctx.moveTo(0, -GRID_SIZE / 2);
                ctx.lineTo(GRID_SIZE / 2, 0);
                ctx.lineTo(0, GRID_SIZE / 2);
                ctx.lineTo(-GRID_SIZE / 2, 0);
                ctx.closePath();
                ctx.fill();
                
                // Draw inner shine
                ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
                ctx.beginPath();
                ctx.moveTo(0, -GRID_SIZE / 4);
                ctx.lineTo(GRID_SIZE / 4, 0);
                ctx.lineTo(0, GRID_SIZE / 4);
                ctx.lineTo(-GRID_SIZE / 4, 0);
                ctx.closePath();
                ctx.fill();
                
                ctx.restore();
            }
        });
    }
    
    // Draw border
    function drawBorder() {
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 3;
        ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);
        
        // Add corner decorations
        const cornerSize = 20;
        ctx.fillStyle = '#22c55e';
        
        // Top-left
        ctx.fillRect(0, 0, cornerSize, 3);
        ctx.fillRect(0, 0, 3, cornerSize);
        
        // Top-right
        ctx.fillRect(canvas.width - cornerSize, 0, cornerSize, 3);
        ctx.fillRect(canvas.width - 3, 0, 3, cornerSize);
        
        // Bottom-left
        ctx.fillRect(0, canvas.height - 3, cornerSize, 3);
        ctx.fillRect(0, canvas.height - cornerSize, 3, cornerSize);
        
        // Bottom-right
        ctx.fillRect(canvas.width - cornerSize, canvas.height - 3, cornerSize, 3);
        ctx.fillRect(canvas.width - 3, canvas.height - cornerSize, 3, cornerSize);
    }
    
    // Draw powerup status
    function drawPowerupStatus() {
        const statusX = 10;
        const statusY = 10;
        
        // Draw powerup icon
        ctx.fillStyle = '#8b5cf6';
        ctx.font = 'bold 16px Arial';
        ctx.fillText('⚡', statusX, statusY + 15);
        
        // Draw powerup count
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 14px Arial';
        ctx.fillText(`x${powerups}`, statusX + 20, statusY + 15);
        
        // Draw invincibility timer
        if (isInvincible) {
            ctx.fillStyle = '#fbbf24';
            ctx.font = 'bold 14px Arial';
            ctx.fillText(`${Math.ceil(invincibleTimer / 1000)}s`, statusX + 45, statusY + 15);
        }
    }
    
    // Draw invincibility effect
    function drawInvincibilityEffect() {
        const time = Date.now();
        const opacity = 0.2 + 0.1 * Math.sin(time / 100);
        
        ctx.fillStyle = `rgba(251, 191, 36, ${opacity})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw sparkles
        for (let i = 0; i < 5; i++) {
            const x = Math.random() * canvas.width;
            const y = Math.random() * canvas.height;
            const size = 3 + Math.random() * 4;
            
            ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    // Update game state
    function updateGame() {
        // Update direction
        direction = nextDirection;
        
        // Create new head
        const head = {x: snake[0].x, y: snake[0].y, color: '#22c55e'};
        
        switch(direction) {
            case 'up':
                head.y -= 1;
                break;
            case 'down':
                head.y += 1;
                break;
            case 'left':
                head.x -= 1;
                break;
            case 'right':
                head.x += 1;
                break;
        }
        
        // Check wall collision (wrap around)
        if (head.x < 0) head.x = GRID_WIDTH - 1;
        if (head.x >= GRID_WIDTH) head.x = 0;
        if (head.y < 0) head.y = GRID_HEIGHT - 1;
        if (head.y >= GRID_HEIGHT) head.y = 0;
        
        // Check self collision (unless invincible)
        const selfCollision = snake.some((segment, index) => 
            index > 0 && segment.x === head.x && segment.y === head.y
        );
        
        if (selfCollision && !isInvincible) {
            gameOver();
            return;
        }
        
        // Add new head
        snake.unshift(head);
        
        // Check food collision
        if (head.x === food.x && head.y === food.y) {
            // Increase score based on food type
            score += food.type === 'special' ? 50 : 10;
            foodEaten++;
            
            // Show notification
            showNotification(food.type === 'special' ? 'Ăn được thức ăn đặc biệt! +50 điểm' : 'Ăn thức ăn! +10 điểm', 'success');
            
            // Increase speed every 100 points
            if (score % 100 === 0 && gameSpeed > 50) {
                gameSpeed = Math.max(50, baseSpeed - Math.floor(score / 100) * 10);
                clearInterval(gameLoop);
                gameLoop = setInterval(updateGame, gameSpeed);
                showNotification('Tốc độ tăng!', 'info');
            }
            
            // Generate new food
            generateFood();
            
            // Generate new gems occasionally
            if (Math.random() < 0.3) {
                generateGems();
            }
            
            // Update UI
            updateUI();
        } else {
            // Remove tail if no food eaten
            snake.pop();
        }
        
        // Check gem collision
        gems.forEach((gem, index) => {
            if (!gem.collected && head.x === gem.x && head.y === gem.y) {
                gem.collected = true;
                score += 25;
                showNotification('Thu thập đá quý! +25 điểm', 'info');
                
                // Remove gem after animation
                setTimeout(() => {
                    gems.splice(index, 1);
                }, 500);
                
                updateUI();
            }
        });
        
        // Update invincibility timer
        if (isInvincible) {
            invincibleTimer -= gameSpeed;
            if (invincibleTimer <= 0) {
                isInvincible = false;
                showNotification('Hết thời gian bất tử!', 'warning');
            }
        }
        
        // Redraw game
        drawGame();
    }
    
    // Game over
    function gameOver() {
        gameRunning = false;
        clearInterval(gameLoop);
        clearInterval(timerInterval);
        
        // Update game over count
        gameOverCount++;
        localStorage.setItem('snakeGameOverCount', gameOverCount);
        
        // Update high score if needed
        if (score > highScore) {
            highScore = score;
            localStorage.setItem('snakeHighScore', highScore);
            showNotification('Kỷ lục mới!', 'success');
        }
        
        // Update food eaten
        localStorage.setItem('snakeFoodEaten', foodEaten);
        
        // Update UI
        updateUI();
        
        // Show result modal
        showResult();
    }
    
    // Show result
    function showResult() {
        // Set result values
        resultScore.textContent = score;
        resultLength.textContent = snake.length;
        resultTime.textContent = formatTime(gameTimer);
        
        // Calculate rank
        let rank, rankPercent;
        const performance = score * snake.length / (gameTimer || 1);
        
        if (performance > 1000) {
            rank = 'RẮN THẦN';
            rankPercent = 100;
        } else if (performance > 500) {
            rank = 'CAO THỦ';
            rankPercent = 75;
        } else if (performance > 200) {
            rank = 'TRUNG CẤP';
            rankPercent = 50;
        } else if (performance > 50) {
            rank = 'NGƯỜI CHƠI';
            rankPercent = 25;
        } else {
            rank = 'NGƯỜI MỚI';
            rankPercent = 10;
        }
        
        rankElement.textContent = rank;
        rankProgress.style.width = `${rankPercent}%`;
        
        // Set achievements
        showAchievements();
        
        // Show modal
        resultModal.classList.remove('hidden');
        setTimeout(() => {
            resultModal.classList.add('show');
        }, 10);
    }
    
    // Show achievements
    function showAchievements() {
        achievementList.innerHTML = '';
        
        const achievements = [
            { id: 'score100', name: '100 Điểm', earned: score >= 100, icon: 'fas fa-star' },
            { id: 'score500', name: '500 Điểm', earned: score >= 500, icon: 'fas fa-medal' },
            { id: 'length10', name: 'Rắn Dài', earned: snake.length >= 10, icon: 'fas fa-ruler' },
            { id: 'length20', name: 'Rắn Khổng Lồ', earned: snake.length >= 20, icon: 'fas fa-dragon' },
            { id: 'time60', name: 'Sống Sót', earned: gameTimer >= 60, icon: 'fas fa-clock' },
            { id: 'time180', name: 'Kiên Trì', earned: gameTimer >= 180, icon: 'fas fa-hourglass' },
            { id: 'gems5', name: 'Thợ Săn', earned: gems.filter(g => g.collected).length >= 5, icon: 'fas fa-gem' },
            { id: 'special3', name: 'Sành Ăn', earned: foodEaten >= 3 && food.type === 'special', icon: 'fas fa-utensils' }
        ];
        
        achievements.forEach(achievement => {
            const div = document.createElement('div');
            div.className = `achievement-item ${achievement.earned ? 'earned' : ''}`;
            div.innerHTML = `
                <i class="${achievement.icon}"></i>
                <div class="achievement-name">${achievement.name}</div>
            `;
            achievementList.appendChild(div);
        });
    }
    
    // Start game
    function startGame() {
        if (!gameRunning) {
            gameRunning = true;
            gamePaused = false;
            
            // Start game loop
            gameLoop = setInterval(updateGame, gameSpeed);
            
            // Start timer
            clearInterval(timerInterval);
            timerInterval = setInterval(() => {
                gameTimer++;
                updateTimer();
            }, 1000);
            
            // Update UI
            startBtn.innerHTML = '<i class="fas fa-pause"></i> TẠM DỪNG';
            
            // Hide overlay
            hideOverlay();
            
            // Show notification
            showNotification('Game đã bắt đầu!', 'info');
        }
    }
    
    // Pause game
    function pauseGame() {
        if (gameRunning && !gamePaused) {
            gamePaused = true;
            clearInterval(gameLoop);
            clearInterval(timerInterval);
            
            // Update UI
            startBtn.innerHTML = '<i class="fas fa-play"></i> TIẾP TỤC';
            
            // Show pause overlay
            showOverlay('TẠM DỪNG', 'Nhấn TIẾP TỤC để tiếp tục chơi', 'TIẾP TỤC');
        } else if (gameRunning && gamePaused) {
            gamePaused = false;
            gameLoop = setInterval(updateGame, gameSpeed);
            timerInterval = setInterval(() => {
                gameTimer++;
                updateTimer();
            }, 1000);
            
            // Update UI
            startBtn.innerHTML = '<i class="fas fa-pause"></i> TẠM DỪNG';
            
            // Hide overlay
            hideOverlay();
        }
    }
    
    // Use powerup
    function usePowerup() {
        if (powerups > 0 && gameRunning) {
            powerups--;
            isInvincible = true;
            invincibleTimer = 5000; // 5 seconds
            
            // Update UI
            showNotification('Kích hoạt bất tử trong 5 giây!', 'info');
            updateUI();
        } else if (powerups <= 0) {
            showNotification('Đã hết năng lượng!', 'warning');
        }
    }
    
    // Reset game
    function resetGame() {
        gameRunning = false;
        gamePaused = false;
        clearInterval(gameLoop);
        clearInterval(timerInterval);
        initGame();
        hideOverlay();
        startBtn.innerHTML = '<i class="fas fa-play"></i> BẮT ĐẦU';
    }
    
    // Show overlay
    function showOverlay(title, message, buttonText) {
        overlayTitle.textContent = title;
        overlayMessage.textContent = message;
        overlayBtn.innerHTML = `<i class="fas fa-play"></i> ${buttonText}`;
        overlay.classList.remove('hidden');
    }
    
    // Hide overlay
    function hideOverlay() {
        overlay.classList.add('hidden');
    }
    
    // Show notification
    function showNotification(message, type = 'info') {
        notificationContent.textContent = message;
        notification.className = `notification show ${type}`;
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                notification.classList.add('hidden');
            }, 400);
        }, 3000);
    }
    
    // Update UI
    function updateUI() {
        scoreElement.textContent = score;
        lengthElement.textContent = snake.length;
        speedElement.textContent = Math.round(1500 / gameSpeed);
        highScoreElement.textContent = highScore;
        foodCountElement.textContent = foodEaten;
        gameOverCountElement.textContent = gameOverCount;
    }
    
    // Update timer
    function updateTimer() {
        timerElement.textContent = formatTime(gameTimer);
    }
    
    // Format time
    function formatTime(seconds) {
        const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        const secs = (seconds % 60).toString().padStart(2, '0');
        return `${mins}:${secs}`;
    }
    
    // Change difficulty
    function changeDifficulty(speed) {
        baseSpeed = parseInt(speed);
        gameSpeed = baseSpeed;
        
        // Update active button
        difficultyButtons.forEach(btn => {
            if (parseInt(btn.dataset.speed) === speed) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        
        // Restart game loop if running
        if (gameRunning) {
            clearInterval(gameLoop);
            gameLoop = setInterval(updateGame, gameSpeed);
        }
        
        showNotification(`Đã chuyển sang chế độ: ${speed === '150' ? 'Bình thường' : speed === '100' ? 'Nhanh' : 'Siêu tốc'}`, 'info');
    }
    
    // Share result
    function shareResult() {
        const text = `Tôi vừa chơi SNAKE MASTER và đạt ${score} điểm với độ dài ${snake.length} trong ${formatTime(gameTimer)}! Kỷ lục: ${highScore} điểm. Thách thức bạn cùng chơi!`;
        
        if (navigator.share) {
            navigator.share({
                title: 'Snake Master',
                text: text,
                url: window.location.href
            });
        } else {
            navigator.clipboard.writeText(text).then(() => {
                showNotification('Đã sao chép kết quả vào clipboard!', 'success');
            });
        }
    }
    
    // Event Listeners
    startBtn.addEventListener('click', function() {
        if (!gameRunning || gamePaused) {
            startGame();
        } else {
            pauseGame();
        }
    });
    
    pauseBtn.addEventListener('click', pauseGame);
    powerupBtn.addEventListener('click', usePowerup);
    resetBtn.addEventListener('click', resetGame);
    overlayBtn.addEventListener('click', function() {
        if (!gameRunning) {
            startGame();
        } else if (gamePaused) {
            pauseGame();
        }
    });
    
    playAgainBtn.addEventListener('click', () => {
        resultModal.classList.remove('show');
        setTimeout(() => {
            resultModal.classList.add('hidden');
            resetGame();
            setTimeout(() => startGame(), 500);
        }, 300);
    });
    
    newGameBtn.addEventListener('click', () => {
        resultModal.classList.remove('show');
        setTimeout(() => {
            resultModal.classList.add('hidden');
            resetGame();
        }, 300);
    });
    
    shareBtn.addEventListener('click', shareResult);
    
    difficultyButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            changeDifficulty(btn.dataset.speed);
        });
    });
    
    // Keyboard controls
    document.addEventListener('keydown', function(e) {
        if (!gameRunning || gamePaused) return;
        
        switch(e.key.toLowerCase()) {
            case 'w':
            case 'arrowup':
                if (direction !== 'down') nextDirection = 'up';
                break;
            case 's':
            case 'arrowdown':
                if (direction !== 'up') nextDirection = 'down';
                break;
            case 'a':
            case 'arrowleft':
                if (direction !== 'right') nextDirection = 'left';
                break;
            case 'd':
            case 'arrowright':
                if (direction !== 'left') nextDirection = 'right';
                break;
            case ' ':
            case 'p':
                pauseGame();
                break;
            case 'u':
                usePowerup();
                break;
        }
    });
    
    // Mobile controls
    upBtn.addEventListener('click', () => { if (direction !== 'down') nextDirection = 'up'; });
    downBtn.addEventListener('click', () => { if (direction !== 'up') nextDirection = 'down'; });
    leftBtn.addEventListener('click', () => { if (direction !== 'right') nextDirection = 'left'; });
    rightBtn.addEventListener('click', () => { if (direction !== 'left') nextDirection = 'right'; });
    
    // Initialize game
    initGame();
});
window.addEventListener("keydown", function (e) {
  const keys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Enter"];
  if (keys.includes(e.key)) {
    e.preventDefault();
  }
}, { passive: false });
