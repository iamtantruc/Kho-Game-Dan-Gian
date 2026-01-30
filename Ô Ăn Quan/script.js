// Game state với round AI
const gameState = {
    // Trạng thái bảng
    board: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5], // 10 ô dân
    bigCells: [5, 5], // 2 ô quan lớn
    playerScore: 0,
    aiScore: 0,
    
    // Round AI system
    currentPlayer: 1, // 1: người chơi, 2: AI
    currentRound: 1,
    totalRounds: 3, // Chơi 3 ván
    roundWins: { player: 0, ai: 0, draws: 0 },
    
    // AI levels
    aiLevel: 2, // 1: Dễ, 2: Trung bình, 3: Khó
    aiLevelNames: ["Dễ", "Trung bình", "Khó"],
    
    // Game tracking
    gameOver: false,
    gameStartTime: null,
    gameDuration: 0,
    totalMoves: 0,
    moveHistory: [],
    
    // Statistics
    totalGames: 0,
    playerWins: 0,
    aiWins: 0,
    playerCaptures: 0,
    aiCaptures: 0,
    
    // Undo system
    historyStack: [],
    maxHistory: 10
};

// DOM elements
const smallCells = document.querySelectorAll('.small-cell');
const bigCellCounts = document.querySelectorAll('.big-cell .stone-count');
const smallCellCounts = document.querySelectorAll('.small-cell .stone-count');
const playerScoreElement = document.getElementById('score1');
const aiScoreElement = document.getElementById('score2');
const playerCellsElement = document.getElementById('playerCells');
const aiCellsElement = document.getElementById('aiCells');
const gameStatusElement = document.getElementById('gameStatus');
const turnPlayerElement = document.querySelector('.turn-player');
const gameTimerElement = document.getElementById('gameTimer');
const roundNumberElement = document.getElementById('roundNumber');
const aiLevelElement = document.getElementById('aiLevel');
const lastActionElement = document.getElementById('lastAction');
const nextTurnHintElement = document.getElementById('nextTurnHint');
const historyList = document.getElementById('historyList');
const historyEmptyElement = document.querySelector('.history-empty');
const totalWinsElement = document.getElementById('totalWins');
const totalGamesElement = document.getElementById('totalGames');
const aiWinsElement = document.getElementById('aiWins');

// Modal elements
const notificationModal = document.getElementById('notificationModal');
const notificationTitle = document.getElementById('notificationTitle');
const notificationIcon = document.getElementById('notificationIcon');
const notificationMessage = document.getElementById('notificationMessage');
const notificationConfirm = document.getElementById('notificationConfirm');
const closeNotification = document.getElementById('closeNotification');

const resultModal = document.getElementById('resultModal');
const resultTitle = document.getElementById('resultTitle');
const resultRoundElement = document.getElementById('resultRound');
const winnerIcon = document.getElementById('winnerIcon');
const resultAnnouncement = document.getElementById('resultAnnouncement');
const resultMessage = document.getElementById('resultMessage');
const finalScore1 = document.getElementById('finalScore1');
const finalScore2 = document.getElementById('finalScore2');
const playerNormalScore = document.getElementById('playerNormalScore');
const playerBigScore = document.getElementById('playerBigScore');
const aiNormalScore = document.getElementById('aiNormalScore');
const aiBigScore = document.getElementById('aiBigScore');
const gameDurationElement = document.getElementById('gameDuration');
const totalMovesElement = document.getElementById('totalMoves');
const remainingStonesElement = document.getElementById('remainingStones');
const reviewGameBtn = document.getElementById('reviewGameBtn');
const nextRoundBtn = document.getElementById('nextRoundBtn');
const playAgainBtn = document.getElementById('playAgainBtn');

// Control buttons
const restartBtn = document.getElementById('restartBtn');
const hintBtn = document.getElementById('hintBtn');
const undoBtn = document.getElementById('undoBtn');
const aiMoveBtn = document.getElementById('aiMoveBtn');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');
const exportHistoryBtn = document.getElementById('exportHistoryBtn');
const showDemoBtn = document.getElementById('showDemoBtn');
const practiceBtn = document.getElementById('practiceBtn');

// Guide tabs
const guideTabs = document.querySelectorAll('.guide-tab');
const tabContents = document.querySelectorAll('.tab-content');

// Khởi tạo game
function initGame() {
    resetGameState();
    updateBoard();
    updateScores();
    updatePlayerCells();
    updateTurnIndicator();
    updateGameInfo();
    addEventListeners();
    startGameTimer();
    
    // Hiển thị thông báo chào mừng
    showNotification(
        "Chào mừng đến với Ô Ăn Quan!",
        "Chọn một ô của bạn để bắt đầu trò chơi.",
        "info"
    );
    
    // Thêm lịch sử
    addHistoryItem("Bắt đầu ván " + gameState.currentRound, "system");
    updateActionPanel("Chào mừng! Chọn một ô của bạn để bắt đầu.", "Chọn ô có quân để rải");
}

// Reset game state cho ván mới
function resetGameState() {
    gameState.board = [5, 5, 5, 5, 5, 5, 5, 5, 5, 5];
    gameState.bigCells = [5, 5];
    gameState.playerScore = 0;
    gameState.aiScore = 0;
    gameState.currentPlayer = Math.random() > 0.5 ? 1 : 2; // Ngẫu nhiên người đi trước
    gameState.gameOver = false;
    gameState.gameStartTime = new Date();
    gameState.gameDuration = 0;
    gameState.totalMoves = 0;
    gameState.moveHistory = [];
    gameState.historyStack = [];
    gameState.playerCaptures = 0;
    gameState.aiCaptures = 0;
    
    // Xóa lịch sử nước đi
    historyList.innerHTML = '';
    if (historyEmptyElement) {
        historyList.appendChild(historyEmptyElement);
    }
    
    // Ẩn modal nếu đang hiển thị
    notificationModal.style.display = 'none';
    resultModal.style.display = 'none';
}

// Cập nhật bảng game
function updateBoard() {
    // Cập nhật ô dân
    for (let i = 0; i < 10; i++) {
        smallCellCounts[i].textContent = gameState.board[i];
        smallCellCounts[i].classList.remove('increased');
    }
    
    // Cập nhật ô quan lớn
    bigCellCounts[0].textContent = gameState.bigCells[0];
    bigCellCounts[1].textContent = gameState.bigCells[1];
    bigCellCounts[0].classList.remove('increased');
    bigCellCounts[1].classList.remove('increased');
}

// Cập nhật điểm số
function updateScores() {
    playerScoreElement.textContent = gameState.playerScore;
    aiScoreElement.textContent = gameState.aiScore;
    
    // Hiệu ứng khi điểm tăng
    if (parseInt(playerScoreElement.dataset.lastScore || 0) < gameState.playerScore) {
        playerScoreElement.classList.add('increased');
        setTimeout(() => playerScoreElement.classList.remove('increased'), 500);
    }
    
    if (parseInt(aiScoreElement.dataset.lastScore || 0) < gameState.aiScore) {
        aiScoreElement.classList.add('increased');
        setTimeout(() => aiScoreElement.classList.remove('increased'), 500);
    }
    
    playerScoreElement.dataset.lastScore = gameState.playerScore;
    aiScoreElement.dataset.lastScore = gameState.aiScore;
}

// Cập nhật số ô của người chơi và AI
function updatePlayerCells() {
    const playerCellCount = gameState.board.slice(0, 5).filter(cell => cell > 0).length;
    const aiCellCount = gameState.board.slice(5, 10).filter(cell => cell > 0).length;
    
    playerCellsElement.textContent = playerCellCount + " ô";
    aiCellsElement.textContent = aiCellCount + " ô";
    
    // Cập nhật màu sắc dựa trên số ô
    if (playerCellCount <= 2) {
        playerCellsElement.style.color = "#ff6b6b";
    } else if (playerCellCount <= 3) {
        playerCellsElement.style.color = "#feca57";
    } else {
        playerCellsElement.style.color = "#4ecdc4";
    }
    
    if (aiCellCount <= 2) {
        aiCellsElement.style.color = "#4ecdc4";
    } else if (aiCellCount <= 3) {
        aiCellsElement.style.color = "#feca57";
    } else {
        aiCellsElement.style.color = "#ff6b6b";
    }
}

// Cập nhật chỉ báo lượt chơi
function updateTurnIndicator() {
    const player1Element = document.getElementById('player1');
    const player2Element = document.getElementById('player2');
    
    if (gameState.currentPlayer === 1) {
        player1Element.classList.add('active');
        player2Element.classList.remove('active');
        turnPlayerElement.textContent = "Người chơi";
        turnPlayerElement.style.color = "#4ecdc4";
        
        // Cập nhật gợi ý cho lượt tiếp theo
        updateNextTurnHint("Chọn một ô của bạn có quân để đi");
    } else {
        player1Element.classList.remove('active');
        player2Element.classList.add('active');
        turnPlayerElement.textContent = "Máy tính";
        turnPlayerElement.style.color = "#ff6b6b";
        
        // Cập nhật gợi ý cho lượt tiếp theo
        updateNextTurnHint("Đang chờ AI suy nghĩ...");
    }
}

// Cập nhật thông tin game
function updateGameInfo() {
    roundNumberElement.textContent = gameState.currentRound;
    aiLevelElement.textContent = gameState.aiLevelNames[gameState.aiLevel - 1];
    
    // Cập nhật thống kê
    totalWinsElement.textContent = gameState.playerWins;
    totalGamesElement.textContent = gameState.totalGames;
    aiWinsElement.textContent = gameState.aiWins;
}

// Cập nhật bảng hành động
function updateActionPanel(action, hint) {
    const actionText = lastActionElement.querySelector('span');
    const hintText = nextTurnHintElement.querySelector('span');
    
    if (actionText) actionText.textContent = action;
    if (hintText) hintText.textContent = hint;
}

// Cập nhật gợi ý lượt tiếp theo
function updateNextTurnHint(hint) {
    const hintText = nextTurnHintElement.querySelector('span');
    if (hintText) hintText.textContent = hint;
}

// Bộ đếm thời gian game
let gameTimerInterval;
function startGameTimer() {
    if (gameTimerInterval) clearInterval(gameTimerInterval);
    
    gameState.gameStartTime = new Date();
    
    gameTimerInterval = setInterval(() => {
        const now = new Date();
        const diff = Math.floor((now - gameState.gameStartTime) / 1000);
        gameState.gameDuration = diff;
        
        const minutes = Math.floor(diff / 60);
        const seconds = diff % 60;
        
        gameTimerElement.textContent = 
            minutes.toString().padStart(2, '0') + ":" + 
            seconds.toString().padStart(2, '0');
    }, 1000);
}

// Thêm sự kiện cho các ô và nút
function addEventListeners() {
    // Sự kiện click cho các ô dân của người chơi
    smallCells.forEach(cell => {
        cell.removeEventListener('click', handleCellClick);
        
        // Chỉ cho phép click vào ô của người chơi
        if (cell.dataset.owner === 'player') {
            cell.addEventListener('click', handleCellClick);
        }
    });
    
    // Sự kiện cho các nút điều khiển
    restartBtn.addEventListener('click', () => {
        showNotification("Xác nhận", "Bạn có chắc muốn bắt đầu lại ván này?", "confirm", () => {
            resetGameState();
            updateBoard();
            updateScores();
            updatePlayerCells();
            updateTurnIndicator();
            addHistoryItem("Bắt đầu lại ván " + gameState.currentRound, "system");
            updateActionPanel("Đã bắt đầu lại ván " + gameState.currentRound, "Chọn ô để bắt đầu");
        });
    });
    
    hintBtn.addEventListener('click', showHint);
    undoBtn.addEventListener('click', undoLastMove);
    aiMoveBtn.addEventListener('click', forceAIMove);
    
    // Sự kiện cho lịch sử
    clearHistoryBtn.addEventListener('click', () => {
        showNotification("Xác nhận", "Xóa toàn bộ lịch sử nước đi?", "confirm", () => {
            historyList.innerHTML = '';
            if (historyEmptyElement) {
                historyList.appendChild(historyEmptyElement);
            }
            addHistoryItem("Đã xóa lịch sử", "system");
        });
    });
    
    exportHistoryBtn.addEventListener('click', exportHistory);
    
    // Sự kiện cho các tab hướng dẫn
    guideTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabId = tab.dataset.tab;
            
            // Xóa active class từ tất cả các tab
            guideTabs.forEach(t => t.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            // Thêm active class cho tab được chọn
            tab.classList.add('active');
            document.getElementById(tabId + '-content').classList.add('active');
        });
    });
    
    // Sự kiện cho các nút hướng dẫn
    showDemoBtn.addEventListener('click', showDemo);
    practiceBtn.addEventListener('click', startPracticeMode);
    
    // Sự kiện cho modal
    closeNotification.addEventListener('click', () => {
        notificationModal.style.display = 'none';
    });
    
    notificationConfirm.addEventListener('click', () => {
        notificationModal.style.display = 'none';
    });
    
    // Sự kiện cho modal kết quả
    reviewGameBtn.addEventListener('click', reviewGame);
    nextRoundBtn.addEventListener('click', startNextRound);
    playAgainBtn.addEventListener('click', initGame);
    
    // Đóng modal khi click bên ngoài
    window.addEventListener('click', (e) => {
        if (e.target === notificationModal) {
            notificationModal.style.display = 'none';
        }
        if (e.target === resultModal) {
            resultModal.style.display = 'none';
        }
    });
}

// Xử lý khi click vào ô
function handleCellClick(e) {
    if (gameState.gameOver || gameState.currentPlayer !== 1) {
        showNotification("Thông báo", "Không phải lượt của bạn!", "info");
        return;
    }
    
    const cellIndex = parseInt(e.currentTarget.dataset.index);
    
    // Kiểm tra ô có quân không
    if (gameState.board[cellIndex] === 0) {
        showNotification("Lỗi", "Ô này không có quân để đi!", "warning");
        return;
    }
    
    // Lưu trạng thái hiện tại để có thể undo
    saveGameState();
    
    // Thực hiện nước đi
    if (makeMove(cellIndex)) {
        // Hiệu ứng cho ô được chọn
        e.currentTarget.classList.add('selected');
        setTimeout(() => e.currentTarget.classList.remove('selected'), 800);
        
        // Tăng tổng số nước đi
        gameState.totalMoves++;
        
        // Kiểm tra game over
        if (!gameState.gameOver && gameState.currentPlayer === 2) {
            // AI đi sau một khoảng thời gian
            setTimeout(makeAIMove, 1200);
        }
    }
}

// Lưu trạng thái game để undo
function saveGameState() {
    if (gameState.historyStack.length >= gameState.maxHistory) {
        gameState.historyStack.shift();
    }
    
    gameState.historyStack.push({
        board: [...gameState.board],
        bigCells: [...gameState.bigCells],
        playerScore: gameState.playerScore,
        aiScore: gameState.aiScore,
        currentPlayer: gameState.currentPlayer,
        moveHistory: [...gameState.moveHistory]
    });
}

// Undo nước đi cuối cùng
function undoLastMove() {
    if (gameState.historyStack.length === 0 || gameState.gameOver) {
        showNotification("Thông báo", "Không thể quay lại nước đi!", "info");
        return;
    }
    
    const lastState = gameState.historyStack.pop();
    
    gameState.board = lastState.board;
    gameState.bigCells = lastState.bigCells;
    gameState.playerScore = lastState.playerScore;
    gameState.aiScore = lastState.aiScore;
    gameState.currentPlayer = lastState.currentPlayer;
    gameState.moveHistory = lastState.moveHistory;
    
    // Cập nhật giao diện
    updateBoard();
    updateScores();
    updatePlayerCells();
    updateTurnIndicator();
    
    // Xóa lịch sử nước đi cuối cùng
    const lastHistoryItem = historyList.lastChild;
    if (lastHistoryItem && !lastHistoryItem.classList.contains('history-empty')) {
        historyList.removeChild(lastHistoryItem);
    }
    
    // Nếu không còn lịch sử, hiển thị thông báo
    if (historyList.children.length === 0 && historyEmptyElement) {
        historyList.appendChild(historyEmptyElement);
    }
    
    addHistoryItem("Đã quay lại nước đi trước", "system");
    updateActionPanel("Đã quay lại nước đi", "Tiếp tục chơi");
}

// Thực hiện nước đi
function makeMove(cellIndex) {
    const player = gameState.currentPlayer;
    const isPlayer1 = player === 1;
    
    // Lấy số quân từ ô được chọn
    let stones = gameState.board[cellIndex];
    gameState.board[cellIndex] = 0;
    
    // Vị trí hiện tại
    let currentIndex = cellIndex;
    
    // Tạo hiệu ứng rải quân
    createStoneAnimation(cellIndex, stones);
    
    // Rải quân
    while (stones > 0) {
        // Di chuyển đến ô tiếp theo (ngược chiều kim đồng hồ)
        if (isPlayer1) {
            currentIndex = (currentIndex - 1 + 10) % 10;
        } else {
            currentIndex = (currentIndex + 1) % 10;
        }
        
        // Rải quân
        gameState.board[currentIndex]++;
        stones--;
        
        // Hiệu ứng visual cho ô được rải quân
        const cellElement = document.querySelector(`[data-index="${currentIndex}"]`);
        if (cellElement) {
            cellElement.classList.add('selected');
            setTimeout(() => cellElement.classList.remove('selected'), 300);
        }
    }
    
    // Kiểm tra ăn quân
    let capturedStones = checkCapture(currentIndex, player);
    
    // Cập nhật điểm
    if (player === 1) {
        gameState.playerScore += capturedStones;
        if (capturedStones > 0) gameState.playerCaptures++;
    } else {
        gameState.aiScore += capturedStones;
        if (capturedStones > 0) gameState.aiCaptures++;
    }
    
    // Thêm vào lịch sử
    const playerName = player === 1 ? "Người chơi" : "Máy tính";
    const cellNumber = cellIndex < 5 ? cellIndex + 1 : cellIndex + 1;
    const captureText = capturedStones > 0 ? `, ăn được ${capturedStones} quân` : "";
    
    addHistoryItem(`${playerName} đi ô ${cellNumber}${captureText}`, player === 1 ? "player" : "ai");
    
    // Cập nhật thông báo
    updateActionPanel(
        `${playerName} đã đi ô ${cellNumber}${captureText}`,
        capturedStones > 0 ? `${playerName} được đi tiếp!` : "Lượt chuyển sang đối thủ"
    );
    
    // Cập nhật giao diện
    updateBoard();
    updateScores();
    updatePlayerCells();
    
    // Kiểm tra game over
    if (checkGameOver()) {
        return true;
    }
    
    if (!gameState.gameOver) {
        // Chuyển lượt nếu không ăn được quân
        if (capturedStones === 0) {
            gameState.currentPlayer = player === 1 ? 2 : 1;
            updateTurnIndicator();
        } else {
            // Nếu ăn được quân thì tiếp tục lượt
            updateActionPanel(
                `${playerName} được đi tiếp vì đã ăn quân!`,
                player === 1 ? "Chọn ô tiếp theo của bạn" : "AI đang suy nghĩ nước tiếp theo"
            );
        }
    }
    
    return true;
}

// Tạo hiệu ứng rải quân
function createStoneAnimation(startCellIndex, stoneCount) {
    const startCell = document.querySelector(`[data-index="${startCellIndex}"]`);
    if (!startCell) return;
    
    const startRect = startCell.getBoundingClientRect();
    const container = document.getElementById('stoneAnimationContainer');
    
    for (let i = 0; i < Math.min(stoneCount, 10); i++) {
        const stone = document.createElement('div');
        stone.className = 'stone-animation';
        stone.style.left = (startRect.left + startRect.width / 2 - 7.5) + 'px';
        stone.style.top = (startRect.top + startRect.height / 2 - 7.5) + 'px';
        
        // Random màu sắc
        const colors = ['#ffd166', '#feca57', '#ffb347', '#ff9f43'];
        stone.style.background = colors[Math.floor(Math.random() * colors.length)];
        
        container.appendChild(stone);
        
        // Random hướng bay
        const angle = Math.random() * Math.PI * 2;
        const distance = 30 + Math.random() * 50;
        const targetX = Math.cos(angle) * distance;
        const targetY = Math.sin(angle) * distance;
        
        // Animation
        stone.animate([
            { transform: 'translate(0, 0) scale(1)', opacity: 1 },
            { transform: `translate(${targetX}px, ${targetY}px) scale(0.5)`, opacity: 0 }
        ], {
            duration: 600 + Math.random() * 400,
            easing: 'cubic-bezier(0.215, 0.610, 0.355, 1)'
        });
        
        // Xóa sau khi animation kết thúc
        setTimeout(() => {
            if (stone.parentNode) {
                stone.parentNode.removeChild(stone);
            }
        }, 1000);
    }
}

// Kiểm tra ăn quân
function checkCapture(lastIndex, player) {
    const isPlayer1 = player === 1;
    let capturedStones = 0;
    
    // Chỉ kiểm tra ăn quân nếu ô cuối cùng có 1 quân (sau khi rải)
    if (gameState.board[lastIndex] !== 1) return 0;
    
    // Kiểm tra ô đối diện
    let oppositeIndex;
    if (isPlayer1) {
        // Người chơi ăn từ ô 0-4 (hàng trên)
        if (lastIndex >= 0 && lastIndex <= 4) {
            oppositeIndex = 9 - lastIndex;
        }
    } else {
        // AI ăn từ ô 5-9 (hàng dưới)
        if (lastIndex >= 5 && lastIndex <= 9) {
            oppositeIndex = 9 - lastIndex;
        }
    }
    
    // Nếu có ô đối diện và ô đó có quân
    if (oppositeIndex !== undefined && gameState.board[oppositeIndex] > 0) {
        // Ăn quân từ ô đối diện
        capturedStones += gameState.board[oppositeIndex];
        gameState.board[oppositeIndex] = 0;
        
        // Cũng ăn quân từ ô hiện tại
        capturedStones += gameState.board[lastIndex];
        gameState.board[lastIndex] = 0;
        
        // Hiệu ứng visual cho ô bị ăn
        const oppositeCell = document.querySelector(`[data-index="${oppositeIndex}"]`);
        const lastCell = document.querySelector(`[data-index="${lastIndex}"]`);
        
        if (oppositeCell) {
            oppositeCell.classList.add('captured');
            setTimeout(() => oppositeCell.classList.remove('captured'), 600);
        }
        
        if (lastCell) {
            lastCell.classList.add('captured');
            setTimeout(() => lastCell.classList.remove('captured'), 600);
        }
        
        // Thông báo ăn quân
        if (capturedStones > 0) {
            const playerName = player === 1 ? "Bạn" : "AI";
            showNotification(
                "Ăn quân thành công!",
                `${playerName} đã ăn được ${capturedStones} quân!`,
                "success"
            );
        }
    }
    
    return capturedStones;
}

// AI thực hiện nước đi với Round AI system
function makeAIMove() {
    if (gameState.gameOver || gameState.currentPlayer !== 2) return;
    
    // Thông báo AI đang suy nghĩ
    updateActionPanel("Máy tính đang suy nghĩ...", "AI đang tính toán nước đi tối ưu");
    
    // Độ trễ để tăng cảm giác thực
    setTimeout(() => {
        // Tìm nước đi tốt nhất dựa trên cấp độ AI
        const bestMove = findBestAIMove();
        
        if (bestMove !== -1) {
            // Lưu trạng thái để undo
            saveGameState();
            
            // Thực hiện nước đi
            makeMove(bestMove);
            
            // Hiệu ứng cho ô AI chọn
            const cellElement = document.querySelector(`[data-index="${bestMove}"]`);
            if (cellElement) {
                cellElement.classList.add('selected');
                setTimeout(() => cellElement.classList.remove('selected'), 800);
            }
            
            // Tăng tổng số nước đi
            gameState.totalMoves++;
        } else {
            // Không có nước đi hợp lệ
            showNotification("Thông báo", "AI không có nước đi hợp lệ!", "warning");
            gameState.currentPlayer = 1;
            updateTurnIndicator();
        }
    }, 800); // Độ trễ 800ms để người chơi thấy AI "suy nghĩ"
}

// Tìm nước đi tốt nhất cho AI (Round AI)
function findBestAIMove() {
    const availableMoves = [];
    
    // Tìm các ô có quân của AI (ô 5-9)
    for (let i = 5; i < 10; i++) {
        if (gameState.board[i] > 0) {
            availableMoves.push(i);
        }
    }
    
    if (availableMoves.length === 0) return -1;
    
    // AI cấp độ khác nhau có chiến thuật khác nhau
    let selectedMove;
    
    switch (gameState.aiLevel) {
        case 1: // Dễ - chọn ngẫu nhiên
            selectedMove = availableMoves[Math.floor(Math.random() * availableMoves.length)];
            break;
            
        case 2: // Trung bình - ưu tiên ăn quân, không quá thông minh
            // Ưu tiên các nước đi có thể ăn quân
            let captureMoves = [];
            for (let move of availableMoves) {
                const simulatedResult = simulateMove(move, 2);
                if (simulatedResult.captured > 0) {
                    captureMoves.push({ move, captured: simulatedResult.captured });
                }
            }
            
            if (captureMoves.length > 0) {
                // Chọn nước đi ăn được nhiều quân nhất
                captureMoves.sort((a, b) => b.captured - a.captured);
                selectedMove = captureMoves[0].move;
            } else {
                // Nếu không có nước đi nào ăn được quân
                // Chọn ô có nhiều quân nhất hoặc ít quân nhất (ngẫu nhiên)
                if (Math.random() > 0.5) {
                    // Chọn ô có nhiều quân nhất
                    selectedMove = availableMoves.reduce((maxIdx, idx) => 
                        gameState.board[idx] > gameState.board[maxIdx] ? idx : maxIdx, availableMoves[0]
                    );
                } else {
                    // Chọn ô có ít quân nhất (đôi khi sai lầm)
                    selectedMove = availableMoves.reduce((minIdx, idx) => 
                        gameState.board[idx] < gameState.board[minIdx] ? idx : minIdx, availableMoves[0]
                    );
                }
            }
            break;
            
        case 3: // Khó - AI thông minh, tính toán nhiều bước
            // Đánh giá tất cả các nước đi có thể
            let bestScore = -Infinity;
            let bestMoves = [];
            
            for (let move of availableMoves) {
                const score = evaluateMove(move, 2, 2); // Tính toán 2 bước
                
                if (score > bestScore) {
                    bestScore = score;
                    bestMoves = [move];
                } else if (score === bestScore) {
                    bestMoves.push(move);
                }
            }
            
            // Chọn ngẫu nhiên trong các nước đi tốt nhất
            selectedMove = bestMoves[Math.floor(Math.random() * bestMoves.length)];
            break;
    }
    
    return selectedMove;
}

// Mô phỏng nước đi để đánh giá
function simulateMove(cellIndex, player) {
    // Tạo bản sao của game state
    const simulatedBoard = [...gameState.board];
    
    // Mô phỏng rải quân
    let stones = simulatedBoard[cellIndex];
    simulatedBoard[cellIndex] = 0;
    
    let currentIndex = cellIndex;
    const isPlayer1 = player === 1;
    
    while (stones > 0) {
        if (isPlayer1) {
            currentIndex = (currentIndex - 1 + 10) % 10;
        } else {
            currentIndex = (currentIndex + 1) % 10;
        }
        
        simulatedBoard[currentIndex]++;
        stones--;
    }
    
    // Kiểm tra ăn quân
    let captured = 0;
    if (simulatedBoard[currentIndex] === 1) {
        let oppositeIndex;
        if (isPlayer1) {
            if (currentIndex >= 0 && currentIndex <= 4) {
                oppositeIndex = 9 - currentIndex;
            }
        } else {
            if (currentIndex >= 5 && currentIndex <= 9) {
                oppositeIndex = 9 - currentIndex;
            }
        }
        
        if (oppositeIndex !== undefined && simulatedBoard[oppositeIndex] > 0) {
            captured += simulatedBoard[oppositeIndex];
            captured += simulatedBoard[currentIndex];
        }
    }
    
    return {
        captured: captured,
        lastIndex: currentIndex
    };
}

// Đánh giá nước đi (cho AI khó)
function evaluateMove(cellIndex, player, depth) {
    if (depth === 0) {
        // Đánh giá cơ bản
        const simulatedResult = simulateMove(cellIndex, player);
        
        // Điểm số dựa trên:
        // 1. Số quân ăn được
        // 2. Vị trí chiến lược
        // 3. Nguy cơ để đối thủ ăn lại
        
        let score = simulatedResult.captured * 10;
        
        // Ưu tiên các ô gần quan lớn
        if (cellIndex === 0 || cellIndex === 9) score += 3;
        if (cellIndex === 4 || cellIndex === 5) score += 2;
        
        // Tránh các nước đi cho phép đối thủ ăn lại
        const simulatedBoard = [...gameState.board];
        simulatedBoard[cellIndex] = 0;
        
        // Kiểm tra xem đối thủ có thể ăn lại không
        const opponent = player === 1 ? 2 : 1;
        for (let i = (opponent === 1 ? 0 : 5); i < (opponent === 1 ? 5 : 10); i++) {
            if (simulatedBoard[i] > 0) {
                const opponentResult = simulateMove(i, opponent);
                if (opponentResult.captured > 0) {
                    score -= opponentResult.captured * 5;
                }
            }
        }
        
        return score;
    } else {
        // Đệ quy tính toán sâu hơn
        const simulatedResult = simulateMove(cellIndex, player);
        let score = simulatedResult.captured * 10;
        
        // Giảm độ sâu và tiếp tục đánh giá
        if (simulatedResult.captured > 0) {
            // Nếu ăn được quân, tiếp tục đánh giá nước đi tiếp theo
            // (giả sử người chơi tiếp tục lượt)
            const nextMoves = [];
            for (let i = (player === 1 ? 0 : 5); i < (player === 1 ? 5 : 10); i++) {
                if (gameState.board[i] > 0) {
                    nextMoves.push(i);
                }
            }
            
            if (nextMoves.length > 0) {
                let bestNextScore = -Infinity;
                for (let nextMove of nextMoves) {
                    const nextScore = evaluateMove(nextMove, player, depth - 1);
                    if (nextScore > bestNextScore) {
                        bestNextScore = nextScore;
                    }
                }
                score += bestNextScore * 0.5; // Giảm trọng số của các nước đi sau
            }
        }
        
        return score;
    }
}

// Hiển thị gợi ý cho người chơi
function showHint() {
    if (gameState.gameOver || gameState.currentPlayer !== 1) {
        showNotification("Thông báo", "Không phải lượt của bạn!", "info");
        return;
    }
    
    const availableMoves = [];
    
    // Tìm các ô có quân của người chơi (ô 0-4)
    for (let i = 0; i < 5; i++) {
        if (gameState.board[i] > 0) {
            availableMoves.push(i);
        }
    }
    
    if (availableMoves.length === 0) {
        showNotification("Gợi ý", "Bạn không có nước đi hợp lệ!", "warning");
        return;
    }
    
    // Tìm nước đi tốt nhất
    let bestMove = -1;
    let maxCapture = 0;
    let bestMoves = [];
    
    for (let move of availableMoves) {
        const simulatedResult = simulateMove(move, 1);
        if (simulatedResult.captured > maxCapture) {
            maxCapture = simulatedResult.captured;
            bestMoves = [{ move, captured: simulatedResult.captured }];
        } else if (simulatedResult.captured === maxCapture && simulatedResult.captured > 0) {
            bestMoves.push({ move, captured: simulatedResult.captured });
        }
    }
    
    // Nếu có nhiều nước đi tốt như nhau, chọn một cách ngẫu nhiên
    if (bestMoves.length > 0) {
        const randomBest = bestMoves[Math.floor(Math.random() * bestMoves.length)];
        bestMove = randomBest.move;
        maxCapture = randomBest.captured;
    } else {
        // Nếu không có nước đi nào ăn được quân, chọn ô có nhiều quân nhất
        bestMove = availableMoves.reduce((maxIdx, idx) => 
            gameState.board[idx] > gameState.board[maxIdx] ? idx : maxIdx, availableMoves[0]
        );
    }
    
    // Highlight ô gợi ý
    const cellElement = document.querySelector(`[data-index="${bestMove}"]`);
    if (cellElement) {
        cellElement.classList.add('selected');
        setTimeout(() => cellElement.classList.remove('selected'), 1500);
    }
    
    const captureText = maxCapture > 0 ? ` có thể ăn ${maxCapture} quân` : "";
    showNotification(
        "Gợi ý",
        `Nên đi ô ${bestMove + 1}${captureText}.`,
        "info"
    );
    
    addHistoryItem(`Gợi ý: Nên đi ô ${bestMove + 1}${captureText}`, "system");
}

// Buộc AI đi ngay
function forceAIMove() {
    if (gameState.gameOver || gameState.currentPlayer !== 2) {
        showNotification("Thông báo", "Không phải lượt của AI!", "info");
        return;
    }
    
    makeAIMove();
}

// Kiểm tra kết thúc game
function checkGameOver() {
    // Kiểm tra nếu một bên không còn quân
    const playerHasStones = gameState.board.slice(0, 5).some(stones => stones > 0);
    const aiHasStones = gameState.board.slice(5, 10).some(stones => stones > 0);
    
    if (!playerHasStones || !aiHasStones) {
        gameState.gameOver = true;
        
        // Dừng bộ đếm thời gian
        if (gameTimerInterval) {
            clearInterval(gameTimerInterval);
        }
        
        // Tính điểm từ các ô quan lớn còn lại
        let remainingStones = 0;
        if (!playerHasStones) {
            // AI ăn tất cả quân còn lại
            gameState.aiScore += gameState.bigCells[0] + gameState.bigCells[1];
            remainingStones = gameState.bigCells[0] + gameState.bigCells[1];
            gameState.bigCells[0] = 0;
            gameState.bigCells[1] = 0;
        } else {
            // Người chơi ăn tất cả quân còn lại
            gameState.playerScore += gameState.bigCells[0] + gameState.bigCells[1];
            remainingStones = gameState.bigCells[0] + gameState.bigCells[1];
            gameState.bigCells[0] = 0;
            gameState.bigCells[1] = 0;
        }
        
        updateBoard();
        updateScores();
        
        // Thêm vào lịch sử
        addHistoryItem(`Kết thúc ván ${gameState.currentRound}!`, "system");
        
        // Tăng tổng số game đã chơi
        gameState.totalGames++;
        
        // Xác định người thắng ván này
        let roundWinner = null;
        if (gameState.playerScore > gameState.aiScore) {
            roundWinner = "player";
            gameState.playerWins++;
            gameState.roundWins.player++;
        } else if (gameState.aiScore > gameState.playerScore) {
            roundWinner = "ai";
            gameState.aiWins++;
            gameState.roundWins.ai++;
        } else {
            roundWinner = "draw";
            gameState.roundWins.draws++;
        }
        
        // Cập nhật thống kê
        updateGameInfo();
        
        // Hiển thị kết quả
        showGameResult(roundWinner, remainingStones);
        
        return true;
    }
    
    return false;
}

// Hiển thị kết quả game
function showGameResult(winner, remainingStones) {
    // Cập nhật thông tin kết quả
    resultRoundElement.textContent = gameState.currentRound;
    
    // Tính toán điểm chi tiết
    const playerNormal = gameState.playerScore - (gameState.bigCells[0] + gameState.bigCells[1] > 0 ? 0 : gameState.playerCaptures);
    const aiNormal = gameState.aiScore - (gameState.bigCells[0] + gameState.bigCells[1] > 0 ? 0 : gameState.aiCaptures);
    
    playerNormalScore.textContent = playerNormal;
    playerBigScore.textContent = gameState.playerScore - playerNormal;
    aiNormalScore.textContent = aiNormal;
    aiBigScore.textContent = gameState.aiScore - aiNormal;
    
    finalScore1.textContent = gameState.playerScore;
    finalScore2.textContent = gameState.aiScore;
    
    // Cập nhật thời gian chơi
    const minutes = Math.floor(gameState.gameDuration / 60);
    const seconds = gameState.gameDuration % 60;
    gameDurationElement.textContent = 
        minutes.toString().padStart(2, '0') + ":" + 
        seconds.toString().padStart(2, '0');
    
    totalMovesElement.textContent = gameState.totalMoves;
    remainingStonesElement.textContent = remainingStones;
    
    // Xác định thông báo kết quả
    let title, announcement, message, iconClass, iconColor;
    
    if (winner === "player") {
        title = '<i class="fas fa-trophy"></i><h2>Chiến Thắng!</h2>';
        announcement = "Bạn Đã Thắng!";
        message = `Chúc mừng! Bạn đã thắng ván ${gameState.currentRound} với ${gameState.playerScore} điểm.`;
        iconClass = "fas fa-crown";
        iconColor = "#ffd166";
        
        // Hiệu ứng chiến thắng
        winnerIcon.innerHTML = '<i class="fas fa-crown"></i>';
        winnerIcon.style.color = iconColor;
    } else if (winner === "ai") {
        title = '<i class="fas fa-robot"></i><h2>AI Thắng!</h2>';
        announcement = "AI Đã Thắng!";
        message = `AI đã thắng ván ${gameState.currentRound} với ${gameState.aiScore} điểm. Thử lại nhé!`;
        iconClass = "fas fa-robot";
        iconColor = "#ff6b6b";
        
        winnerIcon.innerHTML = '<i class="fas fa-robot"></i>';
        winnerIcon.style.color = iconColor;
    } else {
        title = '<i class="fas fa-handshake"></i><h2>Hòa!</h2>';
        announcement = "Hòa!";
        message = `Ván ${gameState.currentRound} kết thúc với tỷ số hòa ${gameState.playerScore}-${gameState.aiScore}.`;
        iconClass = "fas fa-handshake";
        iconColor = "#4ecdc4";
        
        winnerIcon.innerHTML = '<i class="fas fa-handshake"></i>';
        winnerIcon.style.color = iconColor;
    }
    
    resultTitle.innerHTML = title;
    resultAnnouncement.textContent = announcement;
    resultMessage.textContent = message;
    
    // Hiển thị nút "Ván tiếp theo" nếu chưa phải ván cuối
    if (gameState.currentRound < gameState.totalRounds) {
        nextRoundBtn.style.display = "inline-flex";
        nextRoundBtn.innerHTML = '<i class="fas fa-forward"></i> Ván tiếp theo';
    } else {
        nextRoundBtn.style.display = "none";
    }
    
    // Hiển thị modal
    resultModal.style.display = "flex";
}

// Bắt đầu ván tiếp theo
function startNextRound() {
    if (gameState.currentRound >= gameState.totalRounds) {
        showNotification("Thông báo", "Đã hết số ván quy định!", "info");
        return;
    }
    
    gameState.currentRound++;
    resultModal.style.display = "none";
    
    // Tăng độ khó của AI sau mỗi ván
    if (gameState.currentRound > 1 && gameState.aiLevel < 3) {
        gameState.aiLevel++;
        showNotification(
            "Nâng cấp AI",
            `AI đã được nâng lên cấp độ: ${gameState.aiLevelNames[gameState.aiLevel - 1]}`,
            "info"
        );
    }
    
    initGame();
}

// Xem lại ván đấu
function reviewGame() {
    showNotification("Thông báo", "Tính năng đang phát triển!", "info");
}

// Xuất lịch sử
function exportHistory() {
    const historyItems = document.querySelectorAll('.history-item');
    if (historyItems.length === 0) {
        showNotification("Thông báo", "Không có lịch sử để xuất!", "info");
        return;
    }
    
    let historyText = "Lịch sử nước đi - Ô Ăn Quan\n";
    historyText += "==============================\n\n";
    
    historyItems.forEach(item => {
        historyText += item.textContent + "\n";
    });
    
    // Tạo file và tải xuống
    const blob = new Blob([historyText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `oanquan-history-${new Date().toISOString().slice(0,10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showNotification("Thành công", "Đã xuất lịch sử nước đi!", "success");
}

// Hiển thị demo
function showDemo() {
    showNotification("Thông báo", "Tính năng đang phát triển!", "info");
}

// Bắt đầu chế độ luyện tập
function startPracticeMode() {
    gameState.aiLevel = 1; // AI dễ
    gameState.currentRound = 1;
    gameState.totalRounds = 1; // Chỉ chơi 1 ván
    
    showNotification(
        "Chế độ luyện tập",
        "Bắt đầu chế độ luyện tập với AI cấp độ Dễ.",
        "info"
    );
    
    initGame();
}

// Hiển thị thông báo
function showNotification(title, message, type, callback = null) {
    notificationTitle.textContent = title;
    notificationMessage.textContent = message;
    
    // Đặt icon theo loại thông báo
    let iconClass, iconColor;
    switch (type) {
        case "success":
            iconClass = "fas fa-check-circle";
            iconColor = "#2ecc71";
            break;
        case "warning":
            iconClass = "fas fa-exclamation-triangle";
            iconColor = "#feca57";
            break;
        case "error":
            iconClass = "fas fa-times-circle";
            iconColor = "#ff6b6b";
            break;
        case "confirm":
            iconClass = "fas fa-question-circle";
            iconColor = "#54a0ff";
            break;
        default:
            iconClass = "fas fa-info-circle";
            iconColor = "#4ecdc4";
    }
    
    notificationIcon.innerHTML = `<i class="${iconClass}"></i>`;
    notificationIcon.style.color = iconColor;
    
    // Xử lý callback khi xác nhận
    if (callback && type === "confirm") {
        const originalConfirm = notificationConfirm.onclick;
        notificationConfirm.onclick = () => {
            notificationModal.style.display = "none";
            callback();
            notificationConfirm.onclick = originalConfirm;
        };
    }
    
    notificationModal.style.display = "flex";
}

// Thêm mục vào lịch sử
function addHistoryItem(text, type = "system") {
    // Xóa thông báo "lịch sử trống" nếu có
    if (historyEmptyElement && historyEmptyElement.parentNode) {
        historyEmptyElement.parentNode.removeChild(historyEmptyElement);
    }
    
    const historyItem = document.createElement('div');
    historyItem.className = `history-item ${type}`;
    
    // Icon theo loại
    let icon;
    switch (type) {
        case "player":
            icon = '<i class="fas fa-user"></i>';
            break;
        case "ai":
            icon = '<i class="fas fa-robot"></i>';
            break;
        default:
            icon = '<i class="fas fa-info"></i>';
    }
    
    const time = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    historyItem.innerHTML = `
        ${icon}
        <span class="history-time">[${time}]</span>
        <span class="history-text">${text}</span>
    `;
    
    historyList.appendChild(historyItem);
    
    // Tự động scroll xuống dưới cùng
    historyList.scrollTop = historyList.scrollHeight;
    
    // Giới hạn số mục lịch sử
    const items = historyList.querySelectorAll('.history-item');
    if (items.length > 50) {
        items[0].remove();
    }
}

// Khởi động game khi trang được tải
document.addEventListener('DOMContentLoaded', () => {
    // Khởi tạo game
    initGame();
    
    // Thêm hiệu ứng cho các ô khi hover
    smallCells.forEach(cell => {
        cell.addEventListener('mouseenter', () => {
            if (cell.dataset.owner === 'player' && gameState.currentPlayer === 1 && !gameState.gameOver) {
                const cellIndex = parseInt(cell.dataset.index);
                if (gameState.board[cellIndex] > 0) {
                    cell.style.transform = 'scale(1.1)';
                    cell.style.boxShadow = '0 0 20px rgba(78, 205, 196, 0.5)';
                }
            }
        });
        
        cell.addEventListener('mouseleave', () => {
            cell.style.transform = '';
            cell.style.boxShadow = '';
        });
    });
    
    // Thêm hiệu ứng cho các nút
    const buttons = document.querySelectorAll('.btn, .control-btn, .history-btn, .quick-action-btn');
    buttons.forEach(btn => {
        btn.addEventListener('mousedown', () => {
            btn.style.transform = 'translateY(2px)';
        });
        
        btn.addEventListener('mouseup', () => {
            btn.style.transform = '';
        });
        
        btn.addEventListener('mouseleave', () => {
            btn.style.transform = '';
        });
    });
    
    // Khởi tạo thống kê từ localStorage nếu có
    const savedStats = localStorage.getItem('oanquan_stats');
    if (savedStats) {
        const stats = JSON.parse(savedStats);
        gameState.totalGames = stats.totalGames || 0;
        gameState.playerWins = stats.playerWins || 0;
        gameState.aiWins = stats.aiWins || 0;
        updateGameInfo();
    }
    
    // Lưu thống kê khi đóng trang
    window.addEventListener('beforeunload', () => {
        const stats = {
            totalGames: gameState.totalGames,
            playerWins: gameState.playerWins,
            aiWins: gameState.aiWins
        };
        localStorage.setItem('oanquan_stats', JSON.stringify(stats));
    });
});