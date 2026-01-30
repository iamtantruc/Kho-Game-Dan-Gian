document.addEventListener('DOMContentLoaded', function() {
    // Các phần tử DOM
    const gameBoard = document.getElementById('game-board');
    const movesElement = document.getElementById('moves');
    const timerElement = document.getElementById('timer');
    const scoreElement = document.getElementById('score');
    const pairsElement = document.getElementById('pairs');
    const winsElement = document.getElementById('wins');
    const bestTimeElement = document.getElementById('best-time');
    const streakElement = document.getElementById('streak');
    const streakProgress = document.getElementById('streak-progress');
    const currentHint = document.getElementById('current-hint');
    const startBtn = document.getElementById('start-btn');
    const restartBtn = document.getElementById('restart-btn');
    const pauseBtn = document.getElementById('pause-btn');
    const nextHintBtn = document.getElementById('next-hint-btn');
    const optionButtons = document.querySelectorAll('.option-btn');
    const themeButtons = document.querySelectorAll('.theme-btn');
    const powerupCards = document.querySelectorAll('.powerup-card');
    const resultModal = document.getElementById('result-modal');
    const resultTime = document.getElementById('result-time');
    const resultMoves = document.getElementById('result-moves');
    const resultScore = document.getElementById('result-score');
    const rankElement = document.getElementById('rank');
    const rankProgress = document.getElementById('rank-progress');
    const achievementsList = document.getElementById('achievements-list');
    const playAgainBtn = document.getElementById('play-again-btn');
    const newGameBtn = document.getElementById('new-game-btn');
    const shareBtn = document.getElementById('share-btn');
    const peekCount = document.getElementById('peek-count');
    const shuffleCount = document.getElementById('shuffle-count');
    const freezeCount = document.getElementById('freeze-count');
    
    // Biến game
    let cards = [];
    let flippedCards = [];
    let matchedPairs = 0;
    let totalPairs = 8;
    let moves = 0;
    let score = 0;
    let gameActive = false;
    let gamePaused = false;
    let timer = 0;
    let timerInterval;
    let currentDifficulty = 'easy';
    let currentTheme = 'animals';
    let streak = 0;
    let wins = localStorage.getItem('memoryWins') ? parseInt(localStorage.getItem('memoryWins')) : 0;
    let bestTime = localStorage.getItem('memoryBestTime') ? parseInt(localStorage.getItem('memoryBestTime')) : 9999;
    let powerups = {
        peek: 3,
        shuffle: 2,
        freeze: 1
    };
    let canFlip = true;
    
    // Dữ liệu chủ đề
    const themes = {
        animals: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼'],
        fruits: ['🍎', '🍌', '🍇', '🍓', '🍊', '🍉', '🍑', '🥭'],
        flags: ['🇻🇳', '🇺🇸', '🇯🇵', '🇰🇷', '🇨🇳', '🇬🇧', '🇫🇷', '🇩🇪'],
        symbols: ['♠️', '♥️', '♦️', '♣️', '⭐', '⚡', '☀️', '☁️']
    };
    
    // Mẹo chơi
    const hints = [
        "Ghi nhớ vị trí các cặp thẻ giống nhau!",
        "Bắt đầu từ các góc và cạnh của bảng",
        "Tìm các cặp có biểu tượng dễ nhận biết trước",
        "Tạo mental map (bản đồ tư duy) trong đầu",
        "Đếm số lượng từng loại thẻ để dễ nhớ",
        "Chia bảng thành 4 phần và ghi nhớ từng phần",
        "Sử dụng phương pháp 'cung điện trí nhớ'",
        "Tập trung vào hình dạng và màu sắc",
        "Nghỉ ngơi 30 giây nếu cảm thấy quá tải",
        "Thực hành thường xuyên để cải thiện trí nhớ"
    ];
    
    let currentHintIndex = 0;
    
    // Khởi tạo game
    function initGame() {
        // Xóa bảng cũ
        gameBoard.innerHTML = '';
        cards = [];
        flippedCards = [];
        matchedPairs = 0;
        moves = 0;
        score = 0;
        timer = 0;
        streak = 0;
        gameActive = false;
        gamePaused = false;
        canFlip = true;
        
        // Reset powerups
        powerups = {
            peek: 3,
            shuffle: 2,
            freeze: 1
        };
        
        // Cập nhật UI
        updateUI();
        updatePowerups();
        updateHint();
        
        // Tạo bảng dựa trên độ khó
        createBoard();
        
        // Xóa bộ đếm thời gian cũ
        clearInterval(timerInterval);
        timerElement.textContent = '00:00';
        
        // Cập nhật nút bắt đầu
        startBtn.disabled = false;
        startBtn.classList.add('pulse');
        
        // Ẩn modal kết quả
        resultModal.classList.remove('show');
        setTimeout(() => {
            resultModal.classList.add('hidden');
        }, 300);
    }
    
    // Tạo bảng
    function createBoard() {
        // Xác định kích thước dựa trên độ khó
        let rows, cols;
        switch(currentDifficulty) {
            case 'easy':
                rows = 4;
                cols = 4;
                totalPairs = 8;
                break;
            case 'medium':
                rows = 4;
                cols = 6;
                totalPairs = 12;
                break;
            case 'hard':
                rows = 6;
                cols = 6;
                totalPairs = 18;
                break;
        }
        
        // Cập nhật grid layout
        gameBoard.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
        gameBoard.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
        
        // Tạo thẻ
        const symbols = themes[currentTheme];
        let cardValues = [];
        
        // Tạo cặp giá trị
        for (let i = 0; i < totalPairs; i++) {
            const symbol = symbols[i % symbols.length];
            cardValues.push(symbol, symbol);
        }
        
        // Xáo trộn
        cardValues = shuffleArray(cardValues);
        
        // Tạo thẻ HTML
        for (let i = 0; i < cardValues.length; i++) {
            const card = document.createElement('div');
            card.className = 'card';
            card.dataset.index = i;
            card.dataset.value = cardValues[i];
            
            const front = document.createElement('div');
            front.className = 'front';
            front.textContent = cardValues[i];
            
            const back = document.createElement('div');
            back.className = 'back';
            
            card.appendChild(front);
            card.appendChild(back);
            
            card.addEventListener('click', () => flipCard(card));
            gameBoard.appendChild(card);
            
            cards.push({
                element: card,
                value: cardValues[i],
                flipped: false,
                matched: false
            });
        }
        
        pairsElement.textContent = `0/${totalPairs}`;
    }
    
    // Xáo trộn mảng
    function shuffleArray(array) {
        const newArray = [...array];
        for (let i = newArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
        }
        return newArray;
    }
    
    // Lật thẻ
    function flipCard(cardElement) {
        if (!gameActive || gamePaused || !canFlip) return;
        if (flippedCards.length >= 2) return;
        
        const card = cards.find(c => c.element === cardElement);
        if (!card || card.flipped || card.matched) return;
        
        // Lật thẻ
        card.flipped = true;
        card.element.classList.add('flipped');
        flippedCards.push(card);
        
        // Kiểm tra nếu đã lật đủ 2 thẻ
        if (flippedCards.length === 2) {
            moves++;
            canFlip = false;
            setTimeout(() => {
                checkMatch();
                canFlip = true;
            }, 300);
        }
        
        updateUI();
    }
    
    // Kiểm tra khớp
    function checkMatch() {
        const [card1, card2] = flippedCards;
        
        if (card1.value === card2.value) {
            // Khớp thành công
            card1.matched = true;
            card2.matched = true;
            card1.element.classList.add('matched');
            card2.element.classList.add('matched');
            matchedPairs++;
            
            // Tính điểm
            const baseScore = 100;
            const timeBonus = Math.max(0, 300 - timer);
            const streakBonus = streak * 50;
            const moveBonus = Math.max(0, 50 - moves);
            
            const points = baseScore + timeBonus + streakBonus + moveBonus;
            score += points;
            
            // Tăng streak
            streak++;
            updateStreak();
            
            // Hiệu ứng khớp thành công
            createMatchEffect(card1.element, card2.element);
            
            // Kiểm tra chiến thắng
            if (matchedPairs === totalPairs) {
                setTimeout(() => {
                    gameWin();
                }, 500);
            }
            
            // Xóa flippedCards ngay lập tức
            flippedCards = [];
        } else {
            // Không khớp
            streak = 0;
            updateStreak();
            
            // Lật ngược lại sau 1 giây
            setTimeout(() => {
                card1.flipped = false;
                card2.flipped = false;
                card1.element.classList.remove('flipped');
                card2.element.classList.remove('flipped');
                flippedCards = [];
            }, 1000);
        }
        
        updateUI();
    }
    
    // Tạo hiệu ứng khớp thành công
    function createMatchEffect(card1, card2) {
        const rect1 = card1.getBoundingClientRect();
        const rect2 = card2.getBoundingClientRect();
        
        const x1 = rect1.left + rect1.width / 2;
        const y1 = rect1.top + rect1.height / 2;
        const x2 = rect2.left + rect2.width / 2;
        const y2 = rect2.top + rect2.height / 2;
        
        // Tạo các hạt hiệu ứng
        for (let i = 0; i < 20; i++) {
            createParticle(x1, y1);
            createParticle(x2, y2);
        }
        
        // Âm thanh khớp thành công
        playMatchSound();
    }
    
    // Tạo hạt hiệu ứng
    function createParticle(x, y) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        // Random direction
        const angle = Math.random() * Math.PI * 2;
        const distance = 50 + Math.random() * 100;
        const duration = 0.5 + Math.random() * 0.5;
        
        particle.style.cssText = `
            position: fixed;
            width: 10px;
            height: 10px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border-radius: 50%;
            pointer-events: none;
            z-index: 100;
            left: ${x}px;
            top: ${y}px;
            transform: translate(-50%, -50%);
            animation: particleMove ${duration}s ease-out forwards;
        `;
        
        // Add animation keyframes
        const keyframes = `
            @keyframes particleMove {
                0% {
                    transform: translate(-50%, -50%) scale(1);
                    opacity: 1;
                }
                100% {
                    transform: translate(
                        ${Math.cos(angle) * distance}px,
                        ${Math.sin(angle) * distance}px
                    ) scale(0);
                    opacity: 0;
                }
            }
        `;
        
        // Add style if not exists
        if (!document.getElementById('particle-styles')) {
            const style = document.createElement('style');
            style.id = 'particle-styles';
            style.textContent = keyframes;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(particle);
        
        // Remove after animation
        setTimeout(() => {
            particle.remove();
        }, duration * 1000);
    }
    
    // Cập nhật UI
    function updateUI() {
        movesElement.textContent = moves;
        scoreElement.textContent = score;
        pairsElement.textContent = `${matchedPairs}/${totalPairs}`;
        winsElement.textContent = wins;
        
        // Format best time
        if (bestTime === 9999) {
            bestTimeElement.textContent = '--:--';
        } else {
            bestTimeElement.textContent = formatTime(bestTime);
        }
        
        // Cập nhật streak
        streakElement.textContent = streak;
        const streakPercentage = Math.min(100, streak * 10);
        streakProgress.style.width = `${streakPercentage}%`;
        
        // Cập nhật màu streak
        if (streak >= 5) {
            streakProgress.style.background = 'linear-gradient(90deg, #ff9a9e 0%, #fad0c4 100%)';
        } else if (streak >= 3) {
            streakProgress.style.background = 'linear-gradient(90deg, #a1c4fd 0%, #c2e9fb 100%)';
        } else {
            streakProgress.style.background = 'linear-gradient(90deg, #d4fc79 0%, #96e6a1 100%)';
        }
    }
    
    // Cập nhật streak
    function updateStreak() {
        streakElement.textContent = streak;
        const streakPercentage = Math.min(100, streak * 10);
        streakProgress.style.width = `${streakPercentage}%`;
    }
    
    // Cập nhật mẹo
    function updateHint() {
        currentHint.textContent = hints[currentHintIndex];
    }
    
    // Cập nhật powerups
    function updatePowerups() {
        peekCount.textContent = powerups.peek;
        shuffleCount.textContent = powerups.shuffle;
        freezeCount.textContent = powerups.freeze;
        
        powerupCards.forEach(card => {
            const powerup = card.dataset.powerup;
            const count = powerups[powerup];
            card.style.opacity = count > 0 ? '1' : '0.5';
            card.style.cursor = count > 0 ? 'pointer' : 'not-allowed';
        });
    }
    
    // Bắt đầu game
    function startGame() {
        if (gameActive) return;
        
        gameActive = true;
        startBtn.disabled = true;
        startBtn.classList.remove('pulse');
        
        // Bắt đầu bộ đếm thời gian
        timerInterval = setInterval(() => {
            if (!gamePaused) {
                timer++;
                timerElement.textContent = formatTime(timer);
            }
        }, 1000);
        
        // Hiển thị tất cả thẻ trong 3 giây đầu
        showAllCards();
        setTimeout(hideAllCards, 3000);
    }
    
    // Hiển thị tất cả thẻ
    function showAllCards() {
        cards.forEach(card => {
            card.element.classList.add('flipped');
        });
    }
    
    // Ẩn tất cả thẻ
    function hideAllCards() {
        cards.forEach(card => {
            if (!card.matched) {
                card.element.classList.remove('flipped');
                card.flipped = false;
            }
        });
        flippedCards = [];
    }
    
    // Định dạng thời gian
    function formatTime(seconds) {
        const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        const secs = (seconds % 60).toString().padStart(2, '0');
        return `${mins}:${secs}`;
    }
    
    // Chiến thắng
    function gameWin() {
        gameActive = false;
        clearInterval(timerInterval);
        
        // Cập nhật thành tích
        wins++;
        if (timer < bestTime) {
            bestTime = timer;
        }
        
        // Lưu vào localStorage
        localStorage.setItem('memoryWins', wins);
        localStorage.setItem('memoryBestTime', bestTime);
        
        // Hiển thị kết quả
        showResult();
        
        // Âm thanh chiến thắng
        playWinSound();
    }
    
    // Hiển thị kết quả
    function showResult() {
        resultTime.textContent = formatTime(timer);
        resultMoves.textContent = moves;
        resultScore.textContent = score;
        
        // Tính xếp hạng
        let rank, rankPercent;
        const efficiency = (score / (timer + moves)) * 10;
        
        if (efficiency > 50) {
            rank = 'THẦN ĐỒNG';
            rankPercent = 100;
        } else if (efficiency > 30) {
            rank = 'SIÊU TRÍ NHỚ';
            rankPercent = 75;
        } else if (efficiency > 20) {
            rank = 'TRÍ NHỚ TỐT';
            rankPercent = 50;
        } else if (efficiency > 10) {
            rank = 'KHÁ';
            rankPercent = 25;
        } else {
            rank = 'NGƯỜI MỚI';
            rankPercent = 10;
        }
        
        rankElement.textContent = rank;
        rankProgress.style.width = `${rankPercent}%`;
        
        // Hiển thị thành tích
        showAchievements();
        
        // Hiển thị modal
        resultModal.classList.remove('hidden');
        setTimeout(() => {
            resultModal.classList.add('show');
        }, 10);
    }
    
    // Hiển thị thành tích
    function showAchievements() {
        achievementsList.innerHTML = '';
        
        const achievements = [
            {
                title: 'Tốc độ thần tốc',
                desc: 'Hoàn thành dưới 60 giây',
                earned: timer <= 60,
                icon: 'fas fa-bolt'
            },
            {
                title: 'Chính xác tuyệt đối',
                desc: 'Không sai lần nào',
                earned: moves === totalPairs,
                icon: 'fas fa-bullseye'
            },
            {
                title: 'Combo bất bại',
                desc: '10 cặp liên tiếp không sai',
                earned: streak >= 10,
                icon: 'fas fa-fire'
            },
            {
                title: 'Trí nhớ siêu phàm',
                desc: 'Điểm số trên 5000',
                earned: score >= 5000,
                icon: 'fas fa-brain'
            }
        ];
        
        achievements.forEach(achievement => {
            const div = document.createElement('div');
            div.className = `achievement-item ${achievement.earned ? 'earned' : ''}`;
            div.innerHTML = `
                <i class="${achievement.icon}"></i>
                <div class="achievement-text">
                    <div class="achievement-title">${achievement.title}</div>
                    <div class="achievement-desc">${achievement.desc}</div>
                </div>
                ${achievement.earned ? '<i class="fas fa-check-circle"></i>' : ''}
            `;
            achievementsList.appendChild(div);
        });
    }
    
    // Tạm dừng game
    function togglePause() {
        if (!gameActive) return;
        
        gamePaused = !gamePaused;
        pauseBtn.innerHTML = gamePaused ? 
            '<i class="fas fa-play"></i> Tiếp tục' : 
            '<i class="fas fa-pause"></i> Tạm dừng';
        
        if (gamePaused) {
            clearInterval(timerInterval);
        } else {
            timerInterval = setInterval(() => {
                timer++;
                timerElement.textContent = formatTime(timer);
            }, 1000);
        }
    }
    
    // Sử dụng powerup
    function usePowerup(powerup) {
        if (!gameActive || gamePaused) return;
        if (powerups[powerup] <= 0) return;
        
        powerups[powerup]--;
        updatePowerups();
        
        switch(powerup) {
            case 'peek':
                peekAllCards();
                break;
            case 'shuffle':
                shuffleRemainingCards();
                break;
            case 'freeze':
                freezeTimer();
                break;
        }
    }
    
    // Nhìn lén tất cả thẻ
    function peekAllCards() {
        canFlip = false;
        showAllCards();
        setTimeout(() => {
            hideAllCards();
            canFlip = true;
        }, 2000);
    }
    
    // Xáo trộn thẻ còn lại
    function shuffleRemainingCards() {
        // Lấy thẻ chưa khớp
        const unmatchedCards = cards.filter(card => !card.matched);
        const positions = [];
        const values = [];
        
        // Lấy vị trí và giá trị
        unmatchedCards.forEach(card => {
            positions.push(card.element);
            values.push(card.value);
            card.flipped = false;
            card.element.classList.remove('flipped');
        });
        
        // Xáo trộn giá trị
        const shuffledValues = shuffleArray(values);
        
        // Gán giá trị mới
        positions.forEach((element, index) => {
            element.dataset.value = shuffledValues[index];
            element.querySelector('.front').textContent = shuffledValues[index];
            
            // Cập nhật đối tượng card
            const card = cards.find(c => c.element === element);
            if (card) {
                card.value = shuffledValues[index];
            }
        });
        
        // Reset flipped cards
        flippedCards = [];
        
        // Hiệu ứng xáo trộn
        createShuffleEffect();
    }
    
    // Đóng băng thời gian
    function freezeTimer() {
        clearInterval(timerInterval);
        
        // Hiệu ứng đóng băng
        gameBoard.style.animation = 'freezeEffect 5s linear';
        
        setTimeout(() => {
            if (gameActive && !gamePaused) {
                timerInterval = setInterval(() => {
                    timer++;
                    timerElement.textContent = formatTime(timer);
                }, 1000);
            }
            gameBoard.style.animation = '';
        }, 5000);
        
        // Thêm CSS cho hiệu ứng đóng băng
        const style = document.createElement('style');
        style.textContent = `
            @keyframes freezeEffect {
                0% { filter: brightness(1) hue-rotate(0deg); }
                25% { filter: brightness(1.2) hue-rotate(90deg); }
                50% { filter: brightness(1.5) hue-rotate(180deg); }
                75% { filter: brightness(1.2) hue-rotate(270deg); }
                100% { filter: brightness(1) hue-rotate(360deg); }
            }
        `;
        document.head.appendChild(style);
        
        setTimeout(() => style.remove(), 5000);
    }
    
    // Tạo hiệu ứng xáo trộn
    function createShuffleEffect() {
        gameBoard.style.animation = 'shuffleEffect 0.5s ease';
        
        setTimeout(() => {
            gameBoard.style.animation = '';
        }, 500);
        
        // Thêm CSS
        const style = document.createElement('style');
        style.textContent = `
            @keyframes shuffleEffect {
                0% { transform: scale(1); }
                50% { transform: scale(1.05); }
                100% { transform: scale(1); }
            }
        `;
        document.head.appendChild(style);
        
        setTimeout(() => style.remove(), 500);
    }
    
    // Thay đổi độ khó
    function changeDifficulty(difficulty) {
        currentDifficulty = difficulty;
        
        optionButtons.forEach(btn => {
            if (btn.dataset.difficulty === difficulty) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        
        initGame();
    }
    
    // Thay đổi chủ đề
    function changeTheme(theme) {
        currentTheme = theme;
        
        themeButtons.forEach(btn => {
            if (btn.dataset.theme === theme) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        
        initGame();
    }
    
    // Mẹo tiếp theo
    function nextHint() {
        currentHintIndex = (currentHintIndex + 1) % hints.length;
        updateHint();
    }
    
    // Chia sẻ kết quả
    function shareResult() {
        const text = `Tôi vừa chơi TRÍ NHỚ SIÊU PHÀM và đạt ${score} điểm trong ${formatTime(timer)} với ${moves} lượt! Xếp hạng: ${rankElement.textContent}. Thử thách bản thân ngay!`;
        
        if (navigator.share) {
            navigator.share({
                title: 'Trí Nhớ Siêu Phàm',
                text: text,
                url: window.location.href
            });
        } else {
            // Fallback: copy to clipboard
            navigator.clipboard.writeText(text).then(() => {
                alert('Đã sao chép kết quả vào clipboard!');
            });
        }
    }
    
    // Âm thanh
    function playMatchSound() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = 800;
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.3);
        } catch (e) {
            console.log('Audio not supported');
        }
    }
    
    function playWinSound() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const notes = [523.25, 659.25, 783.99, 1046.50];
            
            notes.forEach((freq, index) => {
                setTimeout(() => {
                    const oscillator = audioContext.createOscillator();
                    const gainNode = audioContext.createGain();
                    
                    oscillator.connect(gainNode);
                    gainNode.connect(audioContext.destination);
                    
                    oscillator.frequency.value = freq;
                    oscillator.type = 'sine';
                    
                    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
                    
                    oscillator.start(audioContext.currentTime);
                    oscillator.stop(audioContext.currentTime + 0.3);
                }, index * 150);
            });
        } catch (e) {
            console.log('Audio not supported');
        }
    }
    
    // Thêm sự kiện
    startBtn.addEventListener('click', startGame);
    restartBtn.addEventListener('click', initGame);
    pauseBtn.addEventListener('click', togglePause);
    nextHintBtn.addEventListener('click', nextHint);
    playAgainBtn.addEventListener('click', () => {
        resultModal.classList.remove('show');
        setTimeout(() => {
            resultModal.classList.add('hidden');
            initGame();
            startGame();
        }, 300);
    });
    newGameBtn.addEventListener('click', () => {
        resultModal.classList.remove('show');
        setTimeout(() => {
            resultModal.classList.add('hidden');
            initGame();
        }, 300);
    });
    shareBtn.addEventListener('click', shareResult);
    
    optionButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            changeDifficulty(this.dataset.difficulty);
        });
    });
    
    themeButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            changeTheme(this.dataset.theme);
        });
    });
    
    powerupCards.forEach(card => {
        card.addEventListener('click', function() {
            usePowerup(this.dataset.powerup);
        });
    });
    
    // Khởi tạo game
    initGame();
    updateUI();
});