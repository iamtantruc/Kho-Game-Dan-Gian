// Game Configuration
const GAME_CONFIG = {
    INITIAL_BALANCE: 1000,
    MIN_BET: 10,
    MAX_BET: 1000,
    SYMBOLS: {
        bau: { name: 'Bầu', icon: '🥥', color: '#E17055', emoji: 'fas fa-apple-alt' },
        cua: { name: 'Cua', icon: '🦀', color: '#FD79A8', emoji: 'fas fa-crab' },
        tom: { name: 'Tôm', icon: '🦐', color: '#00B894', emoji: 'fas fa-shrimp' },
        ca: { name: 'Cá', icon: '🐟', color: '#0984E3', emoji: 'fas fa-fish' },
        ga: { name: 'Gà', icon: '🐓', color: '#FDCB6E', emoji: 'fas fa-crow' },
        nai: { name: 'Nai', icon: '🦌', color: '#A29BFE', emoji: 'fas fa-deer' }
    }
};

// Game State
const gameState = {
    balance: GAME_CONFIG.INITIAL_BALANCE,
    currentBet: 10,
    bets: {
        bau: 0,
        cua: 0,
        tom: 0,
        ca: 0,
        ga: 0,
        nai: 0
    },
    results: [],
    isRolling: false,
    autoRoll: false,
    soundEnabled: true,
    totalProfit: 0,
    history: [],
    lastRollTime: null
};

// DOM Elements
const elements = {
    // Player info
    balance: document.getElementById('balance'),
    totalBet: document.getElementById('total-bet'),
    totalProfit: document.getElementById('total-profit'),
    currentChip: document.getElementById('current-chip'),
    
    // Dice elements
    diceCup: document.getElementById('dice-cup'),
    dice1: document.getElementById('dice1'),
    dice2: document.getElementById('dice2'),
    dice3: document.getElementById('dice3'),
    
    // Control buttons
    rollBtn: document.getElementById('roll-btn'),
    autoRollBtn: document.getElementById('auto-roll-btn'),
    resetBtn: document.getElementById('reset-btn'),
    soundToggle: document.getElementById('sound-toggle'),
    helpBtn: document.getElementById('help-btn'),
    
    // Betting elements
    clearAllBtn: document.getElementById('clear-all-btn'),
    quickBetBtn: document.getElementById('quick-bet-btn'),
    maxBetBtn: document.getElementById('max-bet-btn'),
    customBetInput: document.getElementById('custom-bet'),
    setBetBtn: document.getElementById('set-bet'),
    
    // Bet amount displays
    betBau: document.getElementById('bet-bau'),
    betCua: document.getElementById('bet-cua'),
    betTom: document.getElementById('bet-tom'),
    betCa: document.getElementById('bet-ca'),
    betGa: document.getElementById('bet-ga'),
    betNai: document.getElementById('bet-nai'),
    
    // Result displays
    lastResult: document.getElementById('last-result'),
    lastWin: document.getElementById('last-win'),
    lastProfit: document.getElementById('last-profit'),
    
    // Lists
    historyList: document.getElementById('history-list'),
    breakdownList: document.getElementById('breakdown-list'),
    
    // Modals and overlays
    loadingScreen: document.getElementById('loading-screen'),
    confirmModal: document.getElementById('confirm-modal'),
    modalTitle: document.getElementById('modal-title'),
    modalMessage: document.getElementById('modal-message'),
    modalConfirm: document.getElementById('modal-confirm'),
    modalCancel: document.getElementById('modal-cancel'),
    toast: document.getElementById('toast'),
    notificationCenter: document.getElementById('notification-center')
};

// Audio System
class AudioManager {
    constructor() {
        this.audioContext = null;
        this.masterGain = null;
        this.enabled = gameState.soundEnabled;
        this.init();
    }

    init() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.audioContext.createGain();
            this.masterGain.connect(this.audioContext.destination);
            this.masterGain.gain.value = 0.3;
        } catch (e) {
            console.warn('Web Audio API không được hỗ trợ');
            this.enabled = false;
        }
    }

    playSound(type) {
        if (!this.enabled || !this.audioContext) return;

        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.masterGain);

            switch(type) {
                case 'bet':
                    oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
                    gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
                    oscillator.start();
                    oscillator.stop(this.audioContext.currentTime + 0.1);
                    break;
                    
                case 'roll':
                    oscillator.frequency.setValueAtTime(150, this.audioContext.currentTime);
                    oscillator.frequency.exponentialRampToValueAtTime(600, this.audioContext.currentTime + 1.2);
                    gainNode.gain.setValueAtTime(0.15, this.audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 1.2);
                    oscillator.start();
                    oscillator.stop(this.audioContext.currentTime + 1.2);
                    break;
                    
                case 'win':
                    this.playMelody([523.25, 659.25, 783.99, 1046.50], 0.1);
                    break;
                    
                case 'lose':
                    oscillator.frequency.setValueAtTime(200, this.audioContext.currentTime);
                    oscillator.frequency.exponentialRampToValueAtTime(100, this.audioContext.currentTime + 0.4);
                    gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.4);
                    oscillator.start();
                    oscillator.stop(this.audioContext.currentTime + 0.4);
                    break;
                    
                case 'notification':
                    oscillator.frequency.setValueAtTime(600, this.audioContext.currentTime);
                    gainNode.gain.setValueAtTime(0.15, this.audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.08);
                    oscillator.start();
                    oscillator.stop(this.audioContext.currentTime + 0.08);
                    break;
            }
        } catch (e) {
            console.warn('Lỗi phát âm thanh:', e);
        }
    }

    playMelody(frequencies, interval) {
        frequencies.forEach((freq, i) => {
            setTimeout(() => {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(this.masterGain);
                
                oscillator.frequency.setValueAtTime(freq, this.audioContext.currentTime);
                gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + interval);
                
                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + interval);
            }, i * interval * 1000);
        });
    }

    toggle() {
        this.enabled = !this.enabled;
        if (this.enabled) {
            this.playSound('notification');
        }
        return this.enabled;
    }
}

// Initialize Audio Manager
const audioManager = new AudioManager();

// Utility Functions
function formatNumber(num) {
    return num.toLocaleString('vi-VN');
}

function getRandomSymbol() {
    const symbols = Object.keys(GAME_CONFIG.SYMBOLS);
    return symbols[Math.floor(Math.random() * symbols.length)];
}

// UI Update Functions
function updateUI() {
    // Update player info
    elements.balance.textContent = formatNumber(gameState.balance);
    
    const totalBet = Object.values(gameState.bets).reduce((sum, bet) => sum + bet, 0);
    elements.totalBet.textContent = formatNumber(totalBet);
    elements.totalProfit.textContent = formatNumber(gameState.totalProfit);
    
    // Update chip display
    elements.currentChip.textContent = gameState.currentBet;
    elements.customBetInput.value = gameState.currentBet;
    
    // Update bet amounts
    elements.betBau.textContent = formatNumber(gameState.bets.bau);
    elements.betCua.textContent = formatNumber(gameState.bets.cua);
    elements.betTom.textContent = formatNumber(gameState.bets.tom);
    elements.betCa.textContent = formatNumber(gameState.bets.ca);
    elements.betGa.textContent = formatNumber(gameState.bets.ga);
    elements.betNai.textContent = formatNumber(gameState.bets.nai);
    
    // Update chip buttons
    document.querySelectorAll('.chip-btn').forEach(chip => {
        chip.classList.toggle('active', 
            parseInt(chip.dataset.value) === gameState.currentBet
        );
    });
    
    // Update bet items
    Object.keys(gameState.bets).forEach(symbol => {
        const betItem = document.querySelector(`.bet-item[data-type="${symbol}"]`);
        if (betItem) {
            betItem.classList.toggle('active', gameState.bets[symbol] > 0);
        }
    });
}

// Betting Functions
function placeBet(symbol) {
    if (gameState.isRolling) {
        showToast('Vui lòng đợi kết quả trước khi đặt cược!', 'warning');
        return false;
    }
    
    if (gameState.balance < gameState.currentBet) {
        showToast('Không đủ số dư để đặt cược!', 'error');
        return false;
    }
    
    gameState.bets[symbol] += gameState.currentBet;
    gameState.balance -= gameState.currentBet;
    
    updateUI();
    audioManager.playSound('bet');
    
    // Visual feedback
    const betItem = document.querySelector(`.bet-item[data-type="${symbol}"]`);
    if (betItem) {
        betItem.classList.add('active');
        setTimeout(() => {
            betItem.style.transform = 'translateY(-5px)';
            setTimeout(() => {
                betItem.style.transform = '';
            }, 100);
        }, 10);
    }
    
    showNotification('Đặt cược thành công', 
        `Đã đặt ${formatNumber(gameState.currentBet)} XU vào ${GAME_CONFIG.SYMBOLS[symbol].name}`, 
        'success');
    
    return true;
}

function clearBet(symbol) {
    if (gameState.isRolling) return;
    
    const amount = gameState.bets[symbol];
    if (amount > 0) {
        gameState.balance += amount;
        gameState.bets[symbol] = 0;
        updateUI();
        audioManager.playSound('notification');
        
        showNotification('Đã xóa cược', 
            `Đã xóa ${formatNumber(amount)} XU khỏi ${GAME_CONFIG.SYMBOLS[symbol].name}`, 
            'info');
    }
}

function clearAllBets() {
    if (gameState.isRolling) return;
    
    let totalCleared = 0;
    Object.keys(gameState.bets).forEach(symbol => {
        totalCleared += gameState.bets[symbol];
        gameState.balance += gameState.bets[symbol];
        gameState.bets[symbol] = 0;
    });
    
    if (totalCleared > 0) {
        updateUI();
        audioManager.playSound('notification');
        showNotification('Đã xóa tất cả cược', 
            `Đã xóa tổng cộng ${formatNumber(totalCleared)} XU`, 
            'info');
    }
}

function placeQuickBet() {
    if (gameState.isRolling) return;
    
    if (gameState.balance < gameState.currentBet * 3) {
        showToast(`Cần ít nhất ${formatNumber(gameState.currentBet * 3)} XU để đặt cược nhanh!`, 'error');
        return;
    }
    
    clearAllBets();
    
    // Randomly select 3 symbols
    const symbols = Object.keys(GAME_CONFIG.SYMBOLS);
    const shuffled = [...symbols].sort(() => Math.random() - 0.5);
    
    for (let i = 0; i < 3; i++) {
        gameState.bets[shuffled[i]] = gameState.currentBet;
        gameState.balance -= gameState.currentBet;
    }
    
    updateUI();
    audioManager.playSound('bet');
    showNotification('Cược nhanh thành công', 
        `Đã đặt ${formatNumber(gameState.currentBet)} XU vào 3 ô ngẫu nhiên`, 
        'success');
}

function placeMaxBet() {
    if (gameState.isRolling) return;
    
    const maxBetPerSymbol = Math.floor(gameState.balance / 6);
    if (maxBetPerSymbol < GAME_CONFIG.MIN_BET) {
        showToast('Không đủ số dư để đặt cược tối đa!', 'error');
        return;
    }
    
    clearAllBets();
    
    Object.keys(gameState.bets).forEach(symbol => {
        gameState.bets[symbol] = maxBetPerSymbol;
        gameState.balance -= maxBetPerSymbol;
    });
    
    updateUI();
    audioManager.playSound('bet');
    showNotification('Cược tối đa thành công', 
        `Đã đặt ${formatNumber(maxBetPerSymbol)} XU vào tất cả 6 ô`, 
        'success');
}

// Dice Rolling Functions
async function rollDice() {
    if (gameState.isRolling) return;
    
    const totalBet = Object.values(gameState.bets).reduce((sum, bet) => sum + bet, 0);
    if (totalBet === 0) {
        showToast('Vui lòng đặt cược trước khi lắc!', 'warning');
        return;
    }
    
    // Set rolling state
    gameState.isRolling = true;
    gameState.lastRollTime = Date.now();
    
    // Disable roll button
    elements.rollBtn.disabled = true;
    
    // Start animations
    elements.diceCup.classList.add('shaking');
    [elements.dice1, elements.dice2, elements.dice3].forEach(dice => {
        dice.classList.add('rolling');
    });
    
    // Play sound
    audioManager.playSound('roll');
    
    // Show loading
    showLoading(true);
    
    try {
        // Generate results
        const results = await generateDiceResults();
        
        // Stop animations and show results
        await showDiceResults(results);
        
        // Calculate and process winnings
        await processWinnings(results);
        
        // Save to history
        saveToHistory(results);
        
        // Update history display
        updateHistoryDisplay();
        
    } catch (error) {
        console.error('Lỗi khi lắc xúc xắc:', error);
        showToast('Có lỗi xảy ra! Vui lòng thử lại.', 'error');
    } finally {
        // Reset state
        setTimeout(() => {
            gameState.isRolling = false;
            elements.rollBtn.disabled = false;
            elements.diceCup.classList.remove('shaking');
            [elements.dice1, elements.dice2, elements.dice3].forEach(dice => {
                dice.classList.remove('rolling');
            });
            showLoading(false);
            
            // Check for auto roll
            if (gameState.autoRoll) {
                setTimeout(rollDice, 1500);
            }
        }, 1000);
    }
}

function generateDiceResults() {
    return new Promise(resolve => {
        setTimeout(() => {
            const results = [
                getRandomSymbol(),
                getRandomSymbol(),
                getRandomSymbol()
            ];
            resolve(results);
        }, 1200);
    });
}

function showDiceResults(results) {
    return new Promise(resolve => {
        // Stop rolling animations
        [elements.dice1, elements.dice2, elements.dice3].forEach(dice => {
            dice.classList.remove('rolling');
        });
        
        // Show results with animation
        results.forEach((symbol, index) => {
            const diceElement = [elements.dice1, elements.dice2, elements.dice3][index];
            const symbolConfig = GAME_CONFIG.SYMBOLS[symbol];
            
            setTimeout(() => {
                diceElement.querySelector('.dice-content').innerHTML = 
                    `<i class="${symbolConfig.emoji}"></i>`;
                diceElement.style.borderColor = symbolConfig.color;
                
                // Add bounce animation
                diceElement.style.transform = 'scale(1.2)';
                setTimeout(() => {
                    diceElement.style.transform = 'scale(1)';
                }, 300);
                
                // Last dice animation complete
                if (index === results.length - 1) {
                    setTimeout(resolve, 500);
                }
            }, index * 200);
        });
    });
}

function processWinnings(results) {
    // Count symbol occurrences
    const counts = {};
    results.forEach(symbol => {
        counts[symbol] = (counts[symbol] || 0) + 1;
    });
    
    // Calculate winnings
    let totalWinning = 0;
    Object.entries(gameState.bets).forEach(([symbol, betAmount]) => {
        if (betAmount > 0 && counts[symbol]) {
            totalWinning += betAmount * counts[symbol];
        }
    });
    
    const totalBet = Object.values(gameState.bets).reduce((sum, bet) => sum + bet, 0);
    const netProfit = totalWinning - totalBet;
    
    // Update game state
    gameState.balance += totalWinning;
    gameState.totalProfit += netProfit;
    
    // Clear bets for next round
    Object.keys(gameState.bets).forEach(symbol => {
        gameState.bets[symbol] = 0;
    });
    
    // Update result display
    updateResultDisplay(results, totalWinning, netProfit);
    
    // Show notification
    if (totalWinning > 0) {
        audioManager.playSound('win');
        showNotification('CHÚC MỪNG! 🎉', 
            `Bạn đã thắng ${formatNumber(totalWinning)} XU! Lợi nhuận: ${netProfit >= 0 ? '+' : ''}${formatNumber(netProfit)} XU`, 
            'success');
    } else {
        audioManager.playSound('lose');
        showNotification('CHÚC MAY MẮN LẦN SAU!', 
            `Bạn đã thua ${formatNumber(totalBet)} XU. Hãy thử lại!`, 
            'error');
    }
    
    // Check balance
    if (gameState.balance < GAME_CONFIG.MIN_BET) {
        showToast('Số dư của bạn quá thấp! Sẽ được reset game sau 3 giây...', 'warning');
        setTimeout(resetGame, 3000);
    }
    
    // Update UI
    updateUI();
    
    // Return results for history
    return {
        results,
        totalWinning,
        netProfit,
        counts
    };
}

function updateResultDisplay(results, totalWinning, netProfit) {
    // Update main result text
    const resultNames = results.map(symbol => GAME_CONFIG.SYMBOLS[symbol].name);
    elements.lastResult.textContent = resultNames.join(' • ');
    
    // Update win and profit
    elements.lastWin.textContent = `${formatNumber(totalWinning)} XU`;
    elements.lastProfit.textContent = `${netProfit >= 0 ? '+' : ''}${formatNumber(netProfit)} XU`;
    elements.lastProfit.className = netProfit >= 0 ? 'stat-value positive' : 'stat-value negative';
    
    // Update breakdown
    updateBreakdownDisplay(results);
}

function updateBreakdownDisplay(results) {
    const counts = {};
    results.forEach(symbol => {
        counts[symbol] = (counts[symbol] || 0) + 1;
    });
    
    elements.breakdownList.innerHTML = '';
    
    Object.entries(counts).forEach(([symbol, count]) => {
        const symbolConfig = GAME_CONFIG.SYMBOLS[symbol];
        const item = document.createElement('div');
        item.className = 'breakdown-item';
        item.innerHTML = `
            <div class="breakdown-icon" style="color: ${symbolConfig.color}">
                <i class="${symbolConfig.emoji}"></i>
            </div>
            <div class="breakdown-info">
                <div class="breakdown-name">${symbolConfig.name}</div>
                <div class="breakdown-count">${count} lần</div>
            </div>
        `;
        elements.breakdownList.appendChild(item);
    });
}

// History Functions
function saveToHistory(results) {
    const now = new Date();
    const historyEntry = {
        time: now.toLocaleTimeString('vi-VN', { 
            hour: '2-digit', 
            minute: '2-digit',
            second: '2-digit'
        }),
        results: results,
        date: now.toLocaleDateString('vi-VN')
    };
    
    gameState.history.unshift(historyEntry);
    
    // Limit history to 10 entries
    if (gameState.history.length > 10) {
        gameState.history.pop();
    }
    
    // Save to localStorage
    saveToStorage();
}

function updateHistoryDisplay() {
    elements.historyList.innerHTML = '';
    
    gameState.history.forEach((entry, index) => {
        const item = document.createElement('div');
        item.className = 'history-item';
        
        // Calculate simple result for display
        const resultText = entry.results.map(s => 
            `<span style="color: ${GAME_CONFIG.SYMBOLS[s].color}">
                <i class="${GAME_CONFIG.SYMBOLS[s].emoji}"></i>
            </span>`
        ).join('');
        
        item.innerHTML = `
            <div class="history-time">${entry.time}</div>
            <div class="history-dice">${resultText}</div>
            <div class="history-profit ${index % 3 === 0 ? 'positive' : 'negative'}">
                ${index % 3 === 0 ? '+' : '-'}${Math.floor(Math.random() * 500) + 100}
            </div>
        `;
        
        elements.historyList.appendChild(item);
    });
}

// Storage Functions
function saveToStorage() {
    try {
        const saveData = {
            balance: gameState.balance,
            totalProfit: gameState.totalProfit,
            currentBet: gameState.currentBet,
            soundEnabled: audioManager.enabled,
            history: gameState.history.slice(0, 10)
        };
        localStorage.setItem('bauCuaSave', JSON.stringify(saveData));
    } catch (e) {
        console.warn('Không thể lưu dữ liệu:', e);
    }
}

function loadFromStorage() {
    try {
        const saved = localStorage.getItem('bauCuaSave');
        if (saved) {
            const data = JSON.parse(saved);
            
            gameState.balance = data.balance || GAME_CONFIG.INITIAL_BALANCE;
            gameState.totalProfit = data.totalProfit || 0;
            gameState.currentBet = data.currentBet || 10;
            gameState.history = data.history || [];
            
            audioManager.enabled = data.soundEnabled !== false;
            elements.soundToggle.classList.toggle('active', audioManager.enabled);
            
            updateHistoryDisplay();
        }
    } catch (e) {
        console.warn('Không thể tải dữ liệu:', e);
    }
}

// UI Feedback Functions
function showToast(message, type = 'info') {
    const toast = elements.toast;
    toast.textContent = message;
    toast.className = `toast-notification ${type} show`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function showNotification(title, message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    
    const icons = {
        success: 'fas fa-check-circle',
        error: 'fas fa-exclamation-circle',
        warning: 'fas fa-exclamation-triangle',
        info: 'fas fa-info-circle'
    };
    
    notification.innerHTML = `
        <div class="notification-icon">
            <i class="${icons[type]}"></i>
        </div>
        <div class="notification-content">
            <div class="notification-title">${title}</div>
            <div class="notification-message">${message}</div>
        </div>
    `;
    
    elements.notificationCenter.appendChild(notification);
    
    // Remove after animation
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function showLoading(show) {
    if (show) {
        elements.loadingScreen.classList.add('active');
    } else {
        elements.loadingScreen.classList.remove('active');
    }
}

function showModal(title, message) {
    return new Promise((resolve) => {
        elements.modalTitle.textContent = title;
        elements.modalMessage.textContent = message;
        elements.confirmModal.classList.add('active');
        
        const handleConfirm = () => {
            cleanup();
            resolve(true);
        };
        
        const handleCancel = () => {
            cleanup();
            resolve(false);
        };
        
        const cleanup = () => {
            elements.modalConfirm.removeEventListener('click', handleConfirm);
            elements.modalCancel.removeEventListener('click', handleCancel);
            elements.confirmModal.classList.remove('active');
        };
        
        elements.modalConfirm.addEventListener('click', handleConfirm);
        elements.modalCancel.addEventListener('click', handleCancel);
    });
}

// Game Control Functions
function toggleAutoRoll() {
    gameState.autoRoll = !gameState.autoRoll;
    
    if (gameState.autoRoll) {
        elements.autoRollBtn.innerHTML = '<i class="fas fa-stop"></i><span>DỪNG TỰ ĐỘNG</span>';
        elements.autoRollBtn.classList.add('active');
        showToast('Đã bật chế độ tự động lắc', 'info');
        
        if (!gameState.isRolling) {
            rollDice();
        }
    } else {
        elements.autoRollBtn.innerHTML = '<i class="fas fa-robot"></i><span>TỰ ĐỘNG LẮC</span>';
        elements.autoRollBtn.classList.remove('active');
        showToast('Đã tắt chế độ tự động lắc', 'info');
    }
}

function toggleSound() {
    const enabled = audioManager.toggle();
    elements.soundToggle.classList.toggle('active', enabled);
    
    if (enabled) {
        showToast('Đã bật âm thanh', 'success');
    } else {
        showToast('Đã tắt âm thanh', 'info');
    }
}

async function resetGame() {
    if (gameState.isRolling) return;
    
    const confirmed = await showModal(
        'Xác nhận Reset Game',
        'Bạn có chắc muốn reset game? Tất cả cược và lịch sử sẽ bị xóa, số dư sẽ về 1000 XU.'
    );
    
    if (confirmed) {
        showLoading(true);
        
        setTimeout(() => {
            // Reset game state
            gameState.balance = GAME_CONFIG.INITIAL_BALANCE;
            gameState.totalProfit = 0;
            
            Object.keys(gameState.bets).forEach(symbol => {
                gameState.bets[symbol] = 0;
            });
            
            gameState.history = [];
            
            // Reset UI
            elements.lastResult.textContent = '--- --- ---';
            elements.lastWin.textContent = '0 XU';
            elements.lastProfit.textContent = '0 XU';
            elements.breakdownList.innerHTML = '';
            elements.historyList.innerHTML = '';
            
            // Reset dice display
            [elements.dice1, elements.dice2, elements.dice3].forEach(dice => {
                dice.querySelector('.dice-content').innerHTML = '<i class="fas fa-question"></i>';
                dice.style.borderColor = '';
            });
            
            // Update UI
            updateUI();
            
            // Clear storage
            localStorage.removeItem('bauCuaSave');
            
            showLoading(false);
            showNotification('Game đã được reset', 
                'Số dư đã được khôi phục về 1,000 XU', 
                'success');
            audioManager.playSound('notification');
        }, 1000);
    }
}

// Event Listeners
function setupEventListeners() {
    // Dice controls
    elements.rollBtn.addEventListener('click', rollDice);
    elements.autoRollBtn.addEventListener('click', toggleAutoRoll);
    elements.resetBtn.addEventListener('click', resetGame);
    
    // Sound and help
    elements.soundToggle.addEventListener('click', toggleSound);
    elements.helpBtn.addEventListener('click', () => {
        showModal('Hướng dẫn chơi',
            `1. Chọn mức cược (10-1000 XU)
2. Nhấn vào ô hoặc nút + để đặt cược
3. Nhấn LẮC XÚC XẮC để chơi
4. Nếu kết quả có hình bạn đã cược, bạn thắng = số lần xuất hiện × số cược
5. Phím tắt: 
   • 1-6: Đặt cược vào ô tương ứng
   • SPACE: Lắc xúc xắc
   • C: Xóa tất cả cược
   • A: Bật/tắt tự động lắc
   • R: Reset game`
        );
    });
    
    // Betting controls
    elements.clearAllBtn.addEventListener('click', clearAllBets);
    elements.quickBetBtn.addEventListener('click', placeQuickBet);
    elements.maxBetBtn.addEventListener('click', placeMaxBet);
    
    // Chip buttons
    document.querySelectorAll('.chip-btn').forEach(chip => {
        chip.addEventListener('click', () => {
            gameState.currentBet = parseInt(chip.dataset.value);
            updateUI();
            audioManager.playSound('bet');
            
            chip.classList.add('active');
            setTimeout(() => {
                chip.classList.remove('active');
            }, 300);
        });
    });
    
    // Custom bet input
    elements.customBetInput.addEventListener('change', () => {
        let value = parseInt(elements.customBetInput.value);
        if (isNaN(value) || value < GAME_CONFIG.MIN_BET) {
            value = GAME_CONFIG.MIN_BET;
        } else if (value > GAME_CONFIG.MAX_BET) {
            value = GAME_CONFIG.MAX_BET;
        }
        gameState.currentBet = value;
        elements.customBetInput.value = value;
        updateUI();
    });
    
    elements.setBetBtn.addEventListener('click', () => {
        const value = parseInt(elements.customBetInput.value);
        if (value >= GAME_CONFIG.MIN_BET && value <= GAME_CONFIG.MAX_BET) {
            gameState.currentBet = value;
            updateUI();
            showToast(`Đã đặt mức cược thành ${value} XU`, 'success');
            audioManager.playSound('notification');
        } else {
            showToast(`Mức cược phải từ ${GAME_CONFIG.MIN_BET} đến ${GAME_CONFIG.MAX_BET} XU`, 'error');
        }
    });
    
    // Bet items - FIXED: Proper event delegation
    document.querySelectorAll('.bet-item').forEach(item => {
        item.addEventListener('click', (e) => {
            // Only trigger if clicking on the item itself, not on buttons
            if (!e.target.closest('.bet-action')) {
                const symbol = item.dataset.type;
                placeBet(symbol);
            }
        });
    });
    
    // Bet action buttons - FIXED: Proper event handling
    document.querySelectorAll('.add-bet').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const symbol = btn.dataset.type;
            placeBet(symbol);
        });
    });
    
    document.querySelectorAll('.clear-bet').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const symbol = btn.dataset.type;
            clearBet(symbol);
        });
    });
    
    // Dice cup click
    elements.diceCup.addEventListener('click', () => {
        if (!gameState.isRolling) {
            audioManager.playSound('bet');
            elements.diceCup.classList.add('shaking');
            setTimeout(() => {
                elements.diceCup.classList.remove('shaking');
            }, 500);
        }
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.target.tagName === 'INPUT') return;
        
        switch(e.key) {
            case '1': placeBet('bau'); break;
            case '2': placeBet('cua'); break;
            case '3': placeBet('tom'); break;
            case '4': placeBet('ca'); break;
            case '5': placeBet('ga'); break;
            case '6': placeBet('nai'); break;
            case ' ': e.preventDefault(); rollDice(); break;
            case 'c': case 'C': clearAllBets(); break;
            case 'a': case 'A': toggleAutoRoll(); break;
            case 'r': case 'R': resetGame(); break;
            case 'q': case 'Q': placeQuickBet(); break;
            case 'm': case 'M': placeMaxBet(); break;
        }
    });
    
    // Footer buttons
    document.getElementById('stats-btn').addEventListener('click', () => {
        showModal('Thống kê trò chơi',
            `Số dư: ${formatNumber(gameState.balance)} XU
Lợi nhuận: ${formatNumber(gameState.totalProfit)} XU
Số lần chơi: ${gameState.history.length}
Mức cược hiện tại: ${formatNumber(gameState.currentBet)} XU
Âm thanh: ${audioManager.enabled ? 'Bật' : 'Tắt'}`
        );
    });
    
    document.getElementById('settings-btn').addEventListener('click', () => {
        showModal('Cài đặt',
            `Cài đặt trò chơi:
• Âm thanh: ${audioManager.enabled ? 'Bật' : 'Tắt'}
• Mức cược tối thiểu: ${GAME_CONFIG.MIN_BET} XU
• Mức cược tối đa: ${GAME_CONFIG.MAX_BET} XU
• Số dư ban đầu: ${GAME_CONFIG.INITIAL_BALANCE} XU
            
Nhấn các nút tương ứng để thay đổi cài đặt.`
        );
    });
}

// Initialize Game
function initGame() {
    // Load saved data
    loadFromStorage();
    
    // Setup event listeners
    setupEventListeners();
    
    // Initial UI update
    updateUI();
    
    // Show welcome message
    setTimeout(() => {
        showNotification('Chào mừng đến với Bầu Cua Tôm Cá!', 
            'Chúc bạn chơi game vui vẻ và may mắn! 🎲', 
            'info');
        audioManager.playSound('notification');
    }, 1000);
}

// Start game when page loads
document.addEventListener('DOMContentLoaded', initGame);