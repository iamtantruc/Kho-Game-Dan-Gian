document.addEventListener('DOMContentLoaded', function() {
    // Các phần tử DOM
    const guessInput = document.getElementById('guess-input');
    const guessBtn = document.getElementById('guess-btn');
    const newGameBtn = document.getElementById('new-game-btn');
    const hintBtn = document.getElementById('hint-btn');
    const revealBtn = document.getElementById('reveal-btn');
    const diffButtons = document.querySelectorAll('.diff-btn');
    
    const guessesElement = document.getElementById('guesses');
    const remainingElement = document.getElementById('remaining');
    const rangeElement = document.getElementById('range');
    const rangeMaxElement = document.getElementById('range-max');
    const guessHistory = document.getElementById('guess-history');
    const hintText = document.getElementById('hint-text');
    const rangeProgress = document.getElementById('range-progress');
    const rangeCurrent = document.getElementById('range-current');
    
    // Biến game
    let secretNumber;
    let guesses = 0;
    let maxGuesses = 10;
    let minRange = 1;
    let maxRange = 100;
    let gameActive = false;
    let currentDifficulty = 'easy';
    let guessHistoryList = [];
    let lowBound = 1;
    let highBound = 100;
    
    // Khởi tạo game
    function initGame() {
        // Tạo số bí mật
        secretNumber = Math.floor(Math.random() * (maxRange - minRange + 1)) + minRange;
        
        // Reset biến
        guesses = 0;
        guessHistoryList = [];
        lowBound = minRange;
        highBound = maxRange;
        gameActive = true;
        
        // Cập nhật UI
        updateUI();
        updateRangeVisual();
        
        // Xóa lịch sử
        guessHistory.innerHTML = '<div class="guess-item"><span>Bắt đầu game mới!</span></div>';
        
        // Cập nhật gợi ý
        hintText.textContent = `Tôi đang nghĩ một số từ ${minRange} đến ${maxRange}. Bạn có ${maxGuesses} lần đoán!`;
        
        // Focus vào input
        guessInput.focus();
        
        console.log(`Số bí mật: ${secretNumber}`); // Cho mục đích debug
    }
    
    // Xử lý đoán số
    function processGuess() {
        if (!gameActive) {
            showMessage('Game chưa bắt đầu! Nhấn "Game mới" để bắt đầu.', 'warning');
            return;
        }
        
        const guess = parseInt(guessInput.value);
        
        // Kiểm tra hợp lệ
        if (isNaN(guess) || guess < minRange || guess > maxRange) {
            showMessage(`Vui lòng nhập số từ ${minRange} đến ${maxRange}!`, 'error');
            guessInput.focus();
            return;
        }
        
        // Tăng số lần đoán
        guesses++;
        
        // Kiểm tra kết quả
        let resultText = '';
        let resultClass = '';
        
        if (guess === secretNumber) {
            // Đoán đúng
            resultText = 'Chính xác!';
            resultClass = 'correct';
            gameActive = false;
            showMessage(`Chúc mừng! Bạn đã đoán đúng số ${secretNumber} sau ${guesses} lần thử!`, 'win');
            
            // Cập nhật gợi ý
            hintText.textContent = `Tuyệt vời! Bạn đã tìm ra số bí mật ${secretNumber}!`;
            
            // Cập nhật visual
            updateRangeVisual(guess, true);
        } else if (guess < secretNumber) {
            // Quá thấp
            resultText = 'Quá thấp!';
            resultClass = 'low';
            lowBound = Math.max(lowBound, guess + 1);
            
            // Cập nhật gợi ý
            hintText.textContent = `Số ${guess} quá thấp. Thử số cao hơn trong khoảng ${lowBound}-${highBound}.`;
            
            // Cập nhật visual
            updateRangeVisual(guess);
        } else {
            // Quá cao
            resultText = 'Quá cao!';
            resultClass = 'high';
            highBound = Math.min(highBound, guess - 1);
            
            // Cập nhật gợi ý
            hintText.textContent = `Số ${guess} quá cao. Thử số thấp hơn trong khoảng ${lowBound}-${highBound}.`;
            
            // Cập nhật visual
            updateRangeVisual(guess);
        }
        
        // Thêm vào lịch sử
        addToHistory(guess, resultText, resultClass);
        
        // Kiểm tra hết lượt đoán
        if (guesses >= maxGuesses && guess !== secretNumber) {
            gameActive = false;
            showMessage(`Hết lượt đoán! Số bí mật là ${secretNumber}.`, 'game-over');
            hintText.textContent = `Game over! Số bí mật là ${secretNumber}.`;
        }
        
        // Cập nhật UI
        updateUI();
        
        // Xóa input
        guessInput.value = '';
        guessInput.focus();
    }
    
    // Thêm vào lịch sử
    function addToHistory(guess, result, className) {
        const guessItem = document.createElement('div');
        guessItem.className = `guess-item ${className}`;
        guessItem.innerHTML = `
            <div>
                <div class="guess-number">${guess}</div>
                <div class="guess-result">Lần đoán thứ ${guesses}</div>
            </div>
            <div class="guess-status">${result}</div>
        `;
        
        // Thêm vào đầu
        guessHistory.insertBefore(guessItem, guessHistory.firstChild);
        
        // Giới hạn số mục hiển thị
        const items = guessHistory.querySelectorAll('.guess-item');
        if (items.length > 10) {
            guessHistory.removeChild(items[items.length - 1]);
        }
        
        // Thêm vào mảng
        guessHistoryList.unshift({
            guess: guess,
            result: result,
            className: className
        });
    }
    
    // Cập nhật UI
    function updateUI() {
        guessesElement.textContent = guesses;
        remainingElement.textContent = maxGuesses - guesses;
        rangeElement.textContent = `${minRange} - ${maxRange}`;
        rangeMaxElement.textContent = maxRange;
    }
    
    // Cập nhật visual khoảng
    function updateRangeVisual(guess = null, isCorrect = false) {
        // Tính phần trăm
        const rangeWidth = maxRange - minRange;
        
        if (isCorrect && guess !== null) {
            // Hiển thị vị trí chính xác
            const percent = ((guess - minRange) / rangeWidth) * 100;
            rangeProgress.style.width = `${percent}%`;
            rangeCurrent.style.left = `${percent}%`;
            rangeCurrent.textContent = guess;
            rangeCurrent.style.background = '#10b981';
        } else if (guess !== null) {
            // Cập nhật thanh progress
            const progressPercent = ((highBound - lowBound) / rangeWidth) * 100;
            const progressStart = ((lowBound - minRange) / rangeWidth) * 100;
            
            rangeProgress.style.width = `${progressPercent}%`;
            rangeProgress.style.left = `${progressStart}%`;
            
            // Cập nhật vị trí đoán hiện tại
            const guessPercent = ((guess - minRange) / rangeWidth) * 100;
            rangeCurrent.style.left = `${guessPercent}%`;
            rangeCurrent.textContent = guess;
            
            // Màu sắc dựa trên kết quả
            if (guess < secretNumber) {
                rangeCurrent.style.background = '#3b82f6'; // Xanh cho quá thấp
            } else {
                rangeCurrent.style.background = '#ef4444'; // Đỏ cho quá cao
            }
        } else {
            // Reset
            rangeProgress.style.width = '100%';
            rangeProgress.style.left = '0%';
            rangeCurrent.style.left = '50%';
            rangeCurrent.textContent = '?';
            rangeCurrent.style.background = '#8b5cf6';
        }
    }
    
    // Thay đổi độ khó
    function changeDifficulty(difficulty) {
        currentDifficulty = difficulty;
        
        // Cập nhật nút active
        diffButtons.forEach(btn => {
            if (btn.dataset.difficulty === difficulty) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        
        // Cập nhật cài đặt dựa trên độ khó
        switch(difficulty) {
            case 'easy':
                minRange = 1;
                maxRange = 50;
                maxGuesses = 10;
                break;
            case 'medium':
                minRange = 1;
                maxRange = 100;
                maxGuesses = 8;
                break;
            case 'hard':
                minRange = 1;
                maxRange = 200;
                maxGuesses = 6;
                break;
        }
        
        // Khởi tạo game mới với độ khó mới
        initGame();
    }
    
    // Gợi ý đặc biệt
    function giveSpecialHint() {
        if (!gameActive) {
            showMessage('Game chưa bắt đầu!', 'warning');
            return;
        }
        
        if (guesses === 0) {
            showMessage('Hãy đoán ít nhất một lần trước!', 'info');
            return;
        }
        
        // Các loại gợi ý khác nhau
        const hints = [
            `Số bí mật là ${secretNumber % 2 === 0 ? 'chẵn' : 'lẻ'}.`,
            `Số bí mật ${secretNumber > 50 ? 'lớn hơn' : 'nhỏ hơn hoặc bằng'} 50.`,
            `Chữ số hàng đơn vị của số bí mật là ${secretNumber % 10}.`,
            `Số bí mật chia hết cho ${getDivisors(secretNumber).join(', ')}.`,
            `Khoảng cách từ số gần đúng nhất của bạn đến số bí mật là ${getClosestDistance()}.`
        ];
        
        const randomHint = hints[Math.floor(Math.random() * hints.length)];
        
        // Hiển thị gợi ý
        showMessage(`Gợi ý đặc biệt: ${randomHint}`, 'hint');
        
        // Giảm số lượt đoán còn lại như hình phạt
        if (maxGuesses - guesses > 1) {
            guesses++;
            updateUI();
        }
    }
    
    // Lấy ước số
    function getDivisors(num) {
        const divisors = [];
        for (let i = 2; i <= Math.min(10, num); i++) {
            if (num % i === 0) {
                divisors.push(i);
            }
        }
        return divisors.length > 0 ? divisors.slice(0, 2) : [num];
    }
    
    // Lấy khoảng cách từ số đoán gần nhất
    function getClosestDistance() {
        if (guessHistoryList.length === 0) return '?';
        
        let closestDistance = Infinity;
        guessHistoryList.forEach(item => {
            const distance = Math.abs(item.guess - secretNumber);
            if (distance < closestDistance) {
                closestDistance = distance;
            }
        });
        
        return closestDistance;
    }
    
    // Tiết lộ đáp án
    function revealAnswer() {
        if (!gameActive) {
            showMessage('Game đã kết thúc!', 'info');
            return;
        }
        
        gameActive = false;
        showMessage(`Số bí mật là ${secretNumber}! Bạn đã sử dụng ${guesses}/${maxGuesses} lượt đoán.`, 'reveal');
        hintText.textContent = `Số bí mật là ${secretNumber}!`;
        updateRangeVisual(secretNumber, true);
    }
    
    // Hiển thị thông báo
    function showMessage(text, type) {
        // Xóa thông báo cũ nếu có
        hideMessage();
        
        const message = document.createElement('div');
        message.id = 'game-message';
        message.innerHTML = `
            <div class="message-content ${type}">
                <h3>${getTitleByType(type)}</h3>
                <p>${text}</p>
                <button id="close-message">OK</button>
            </div>
        `;
        
        // Thêm CSS
        const style = document.createElement('style');
        style.textContent = `
            #game-message {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.85);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 1000;
            }
            
            .message-content {
                background: #1e1b4b;
                padding: 40px;
                border-radius: 15px;
                text-align: center;
                max-width: 500px;
                width: 90%;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
            }
            
            .message-content.win {
                border: 3px solid #10b981;
            }
            
            .message-content.game-over {
                border: 3px solid #ef4444;
            }
            
            .message-content.warning {
                border: 3px solid #f59e0b;
            }
            
            .message-content.error {
                border: 3px solid #dc2626;
            }
            
            .message-content.info {
                border: 3px solid #3b82f6;
            }
            
            .message-content.hint {
                border: 3px solid #8b5cf6;
            }
            
            .message-content.reveal {
                border: 3px solid #7c3aed;
            }
            
            .message-content h3 {
                font-size: 1.8rem;
                margin-bottom: 15px;
            }
            
            .message-content.win h3 {
                color: #10b981;
            }
            
            .message-content.game-over h3 {
                color: #ef4444;
            }
            
            .message-content.warning h3 {
                color: #f59e0b;
            }
            
            .message-content.error h3 {
                color: #dc2626;
            }
            
            .message-content.info h3 {
                color: #3b82f6;
            }
            
            .message-content.hint h3 {
                color: #8b5cf6;
            }
            
            .message-content.reveal h3 {
                color: #7c3aed;
            }
            
            .message-content p {
                color: #ccc;
                margin-bottom: 25px;
                font-size: 1.1rem;
                line-height: 1.5;
            }
            
            #close-message {
                background: linear-gradient(to right, #7c3aed 0%, #8b5cf6 100%);
                color: white;
                border: none;
                padding: 12px 30px;
                border-radius: 50px;
                font-size: 1rem;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.3s ease;
            }
            
            #close-message:hover {
                transform: scale(1.05);
                box-shadow: 0 5px 15px rgba(124, 58, 237, 0.4);
            }
        `;
        
        document.head.appendChild(style);
        document.body.appendChild(message);
        
        // Thêm sự kiện cho nút đóng
        document.getElementById('close-message').addEventListener('click', hideMessage);
    }
    
    // Lấy tiêu đề theo loại
    function getTitleByType(type) {
        switch(type) {
            case 'win': return 'Chúc mừng!';
            case 'game-over': return 'Game Over!';
            case 'warning': return 'Cảnh báo!';
            case 'error': return 'Lỗi!';
            case 'info': return 'Thông tin';
            case 'hint': return 'Gợi ý đặc biệt';
            case 'reveal': return 'Tiết lộ đáp án';
            default: return 'Thông báo';
        }
    }
    
    // Ẩn thông báo
    function hideMessage() {
        const message = document.getElementById('game-message');
        if (message) {
            message.remove();
        }
        
        // Xóa style
        const style = document.querySelector('style');
        if (style && style.textContent.includes('#game-message')) {
            style.remove();
        }
    }
    
    // Xử lý sự kiện nhấn Enter
    guessInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            processGuess();
        }
    });
    
    // Thêm sự kiện cho các nút
    guessBtn.addEventListener('click', processGuess);
    newGameBtn.addEventListener('click', () => {
        initGame();
        hideMessage();
    });
    hintBtn.addEventListener('click', giveSpecialHint);
    revealBtn.addEventListener('click', revealAnswer);
    
    // Thêm sự kiện cho nút độ khó
    diffButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            changeDifficulty(this.dataset.difficulty);
        });
    });
    
    // Khởi tạo game lần đầu
    initGame();
});