// Game state variables
let board = [];
let boardSize = 15;
let currentPlayer = 'X';
let gameActive = true;
let gameMode = 'ai'; // 'ai' or 'two-player'
let difficulty = 'medium'; // 'easy', 'medium', 'hard', 'expert'
let scores = { X: 0, O: 0, draws: 0, total: 0, totalTime: 0 };
let moveHistory = [];
let gameStartTime = null;
let playerTimers = { X: 0, O: 0 };
let soundEnabled = true;
let theme = 'light';
let animationSpeed = 5;
let showHints = true;
let autoSave = true;

// DOM elements
const boardElement = document.getElementById('board');
const statusElement = document.getElementById('status-message');
const currentTurnElement = document.getElementById('current-turn');
const playerXElement = document.getElementById('player-x');
const playerOElement = document.getElementById('player-o');
const scoreXElement = document.getElementById('score-x');
const scoreOElement = document.getElementById('score-o');
const timeXElement = document.getElementById('time-x');
const timeOElement = document.getElementById('time-o');
const gameTimerElement = document.getElementById('game-timer');
const movesListElement = document.getElementById('moves-list');
const totalGamesElement = document.getElementById('total-games');
const winsXElement = document.getElementById('wins-x');
const winsOElement = document.getElementById('wins-o');
const drawsElement = document.getElementById('draws');
const winRateElement = document.getElementById('win-rate');
const avgTimeElement = document.getElementById('avg-time');
const thinkingProgress = document.querySelector('.thinking-progress');

// Buttons
const newGameButton = document.getElementById('new-game');
const changeModeButton = document.getElementById('change-mode');
const undoButton = document.getElementById('undo-move');
const resetButton = document.getElementById('reset-game');
const soundToggleButton = document.getElementById('sound-toggle');
const themeToggleButton = document.getElementById('theme-toggle');
const boardSizeSelect = document.getElementById('board-size');
const difficultyButtons = document.querySelectorAll('.difficulty-btn');

// Modal elements
const settingsModal = document.getElementById('settings-modal');
const modalClose = document.querySelector('.modal-close');
const saveSettingsButton = document.getElementById('save-settings');

// Audio
const clickSound = new Audio('data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEAQB8AAEAfAAABAAgAZGF0YQ');
const winSound = new Audio('data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEAQB8AAEAfAAABAAgAZGF0YQ');
const loseSound = new Audio('data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEAQB8AAEAfAAABAAgAZGF0YQ');
const drawSound = new Audio('data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEAQB8AAEAfAAABAAgAZGF0YQ');

// Initialize game
function initGame() {
    boardSize = parseInt(boardSizeSelect.value);
    createBoard();
    resetGameState();
    updateUI();
    loadScores();
    loadSettings();
    
    // Start game timer
    gameStartTime = Date.now();
    startTimers();
    
    // Start game loop
    requestAnimationFrame(gameLoop);
}

// Create board
function createBoard() {
    board = Array(boardSize).fill().map(() => Array(boardSize).fill(''));
    boardElement.innerHTML = '';
    boardElement.style.gridTemplateColumns = `repeat(${boardSize}, 1fr)`;
    boardElement.style.gridTemplateRows = `repeat(${boardSize}, 1fr)`;
    
    for (let row = 0; row < boardSize; row++) {
        for (let col = 0; col < boardSize; col++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.row = row;
            cell.dataset.col = col;
            
            // Add event listeners
            cell.addEventListener('click', () => handleCellClick(row, col));
            cell.addEventListener('mouseenter', () => handleCellHover(row, col, true));
            cell.addEventListener('mouseleave', () => handleCellHover(row, col, false));
            
            boardElement.appendChild(cell);
        }
    }
}

// Reset game state
function resetGameState() {
    currentPlayer = 'X';
    gameActive = true;
    moveHistory = [];
    playerTimers = { X: 0, O: 0 };
    gameStartTime = Date.now();
    
    // Clear winning line
    document.querySelectorAll('.winning-line').forEach(el => el.remove());
    document.querySelectorAll('.winning-cell').forEach(el => el.classList.remove('winning-cell'));
    
    // Clear moves list
    movesListElement.innerHTML = '<div class="empty-moves">Chưa có nước đi nào</div>';
    
    updateStatus();
}

// Handle cell click
function handleCellClick(row, col) {
    if (!gameActive || board[row][col] !== '') return;
    
    makeMove(row, col, currentPlayer);
    
    // If playing against AI and game is still active
    if (gameMode === 'ai' && gameActive && currentPlayer === 'O') {
        setTimeout(() => makeAIMove(), 500);
    }
}

// Handle cell hover
function handleCellHover(row, col, isEntering) {
    if (!gameActive || board[row][col] !== '' || !showHints) return;
    
    const cell = getCellElement(row, col);
    if (isEntering) {
        cell.classList.add('active');
    } else {
        cell.classList.remove('active');
    }
}

// Make a move
function makeMove(row, col, player) {
    if (!gameActive || board[row][col] !== '') return;
    
    // Update board state
    board[row][col] = player;
    
    // Update UI
    const cell = getCellElement(row, col);
    cell.classList.add(player.toLowerCase());
    
    // Add to move history
    const move = { player, row, col, time: Date.now() - gameStartTime };
    moveHistory.push(move);
    addMoveToHistory(move);
    
    // Play sound
    if (soundEnabled) {
        playSound('click');
    }
    
    // Check for win or draw
    if (checkWin(row, col, player)) {
        endGame(player);
        return;
    }
    
    if (checkDraw()) {
        endGame('draw');
        return;
    }
    
    // Switch player
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    updateStatus();
    updatePlayerTimers();
    
    // Auto save
    if (autoSave) {
        saveGameState();
    }
}

// AI move
function makeAIMove() {
    if (!gameActive) return;
    
    // Show thinking animation
    let progress = 0;
    const thinkingInterval = setInterval(() => {
        progress += 10;
        thinkingProgress.style.width = `${progress}%`;
        
        if (progress >= 100) {
            clearInterval(thinkingInterval);
            thinkingProgress.style.width = '0%';
            
            // Get AI move
            const move = getAIMove();
            if (move) {
                makeMove(move.row, move.col, 'O');
            }
        }
    }, 50);
}

// Get AI move based on difficulty
function getAIMove() {
    switch(difficulty) {
        case 'easy':
            return getEasyAIMove();
        case 'medium':
            return getMediumAIMove();
        case 'hard':
            return getHardAIMove();
        case 'expert':
            return getExpertAIMove();
        default:
            return getMediumAIMove();
    }
}

// Easy AI - Random moves
function getEasyAIMove() {
    const emptyCells = [];
    for (let row = 0; row < boardSize; row++) {
        for (let col = 0; col < boardSize; col++) {
            if (board[row][col] === '') {
                emptyCells.push({ row, col });
            }
        }
    }
    
    if (emptyCells.length === 0) return null;
    return emptyCells[Math.floor(Math.random() * emptyCells.length)];
}

// Medium AI - Basic strategy
function getMediumAIMove() {
    // 1. Check for winning move
    let move = findWinningMove('O');
    if (move) return move;
    
    // 2. Block opponent's winning move
    move = findWinningMove('X');
    if (move) return move;
    
    // 3. Create threats
    move = createThreat('O');
    if (move) return move;
    
    // 4. Block opponent's threats
    move = blockThreat('X');
    if (move) return move;
    
    // 5. Take center or strategic positions
    return getStrategicMove();
}

// Hard AI - Advanced strategy
function getHardAIMove() {
    // Use Minimax algorithm with alpha-beta pruning
    return minimax(board, 3, -Infinity, Infinity, true).move;
}

// Expert AI - Very strong
function getExpertAIMove() {
    // Use Minimax with deeper search and better evaluation
    return minimax(board, 4, -Infinity, Infinity, true).move;
}

// Minimax algorithm with alpha-beta pruning
function minimax(board, depth, alpha, beta, maximizingPlayer) {
    // Base cases
    const winner = checkBoardWinner();
    if (winner === 'O') return { score: 1000 };
    if (winner === 'X') return { score: -1000 };
    if (checkBoardDraw() || depth === 0) {
        return { score: evaluateBoard() };
    }
    
    let bestMove = null;
    
    if (maximizingPlayer) {
        let maxEval = -Infinity;
        const moves = getAllPossibleMoves();
        
        for (const move of moves) {
            board[move.row][move.col] = 'O';
            const evaluation = minimax(board, depth - 1, alpha, beta, false).score;
            board[move.row][move.col] = '';
            
            if (evaluation > maxEval) {
                maxEval = evaluation;
                bestMove = move;
            }
            
            alpha = Math.max(alpha, evaluation);
            if (beta <= alpha) break;
        }
        
        return { score: maxEval, move: bestMove };
    } else {
        let minEval = Infinity;
        const moves = getAllPossibleMoves();
        
        for (const move of moves) {
            board[move.row][move.col] = 'X';
            const evaluation = minimax(board, depth - 1, alpha, beta, true).score;
            board[move.row][move.col] = '';
            
            if (evaluation < minEval) {
                minEval = evaluation;
                bestMove = move;
            }
            
            beta = Math.min(beta, evaluation);
            if (beta <= alpha) break;
        }
        
        return { score: minEval, move: bestMove };
    }
}

// Board evaluation function
function evaluateBoard() {
    let score = 0;
    
    // Evaluate all possible lines
    for (let row = 0; row < boardSize; row++) {
        for (let col = 0; col < boardSize; col++) {
            if (board[row][col] !== '') continue;
            
            // Evaluate this empty cell
            score += evaluatePosition(row, col, 'O') * 2;
            score -= evaluatePosition(row, col, 'X');
        }
    }
    
    return score;
}

// Evaluate a position
function evaluatePosition(row, col, player) {
    let score = 0;
    const directions = [
        [0, 1], [1, 0], [1, 1], [1, -1]
    ];
    
    for (const [dx, dy] of directions) {
        score += evaluateDirection(row, col, dx, dy, player);
    }
    
    return score;
}

// Evaluate direction
function evaluateDirection(row, col, dx, dy, player) {
    let score = 0;
    let count = 0;
    let emptyEnds = 0;
    
    // Check both directions
    for (let i = -4; i <= 4; i++) {
        if (i === 0) continue;
        
        const newRow = row + i * dx;
        const newCol = col + i * dy;
        
        if (newRow >= 0 && newRow < boardSize && newCol >= 0 && newCol < boardSize) {
            if (board[newRow][newCol] === player) {
                count++;
            } else if (board[newRow][newCol] === '') {
                if (i === -4 || i === 4 || 
                    (i < 0 && newRow - dx >= 0 && newCol - dy >= 0 && 
                     newRow - dx < boardSize && newCol - dy < boardSize &&
                     board[newRow - dx][newCol - dy] !== player) ||
                    (i > 0 && newRow + dx >= 0 && newCol + dy >= 0 &&
                     newRow + dx < boardSize && newCol + dy < boardSize &&
                     board[newRow + dx][newCol + dy] !== player)) {
                    emptyEnds++;
                }
            }
        }
    }
    
    // Score patterns
    if (count >= 4) score += 10000;
    else if (count === 3 && emptyEnds >= 2) score += 1000;
    else if (count === 3 && emptyEnds >= 1) score += 500;
    else if (count === 2 && emptyEnds >= 2) score += 100;
    else if (count === 2 && emptyEnds >= 1) score += 50;
    else if (count === 1 && emptyEnds >= 2) score += 10;
    
    return score;
}

// Find winning move
function findWinningMove(player) {
    for (let row = 0; row < boardSize; row++) {
        for (let col = 0; col < boardSize; col++) {
            if (board[row][col] !== '') continue;
            
            board[row][col] = player;
            if (checkWin(row, col, player)) {
                board[row][col] = '';
                return { row, col };
            }
            board[row][col] = '';
        }
    }
    return null;
}

// Create threat
function createThreat(player) {
    // Look for patterns that can lead to wins
    for (let row = 0; row < boardSize; row++) {
        for (let col = 0; col < boardSize; col++) {
            if (board[row][col] !== '') continue;
            
            board[row][col] = player;
            
            // Check if this creates multiple threats
            let threatCount = 0;
            const directions = [[0,1],[1,0],[1,1],[1,-1]];
            
            for (const [dx, dy] of directions) {
                for (let i = -4; i <= 0; i++) {
                    let count = 0;
                    let emptyCount = 0;
                    
                    for (let j = 0; j < 5; j++) {
                        const r = row + (i + j) * dx;
                        const c = col + (i + j) * dy;
                        
                        if (r >= 0 && r < boardSize && c >= 0 && c < boardSize) {
                            if (board[r][c] === player) count++;
                            else if (board[r][c] === '') emptyCount++;
                        }
                    }
                    
                    if (count === 3 && emptyCount === 2) threatCount++;
                }
            }
            
            board[row][col] = '';
            
            if (threatCount >= 2) {
                return { row, col };
            }
        }
    }
    return null;
}

// Block threat
function blockThreat(opponent) {
    return createThreat(opponent);
}

// Get strategic move
function getStrategicMove() {
    // Prefer center
    const center = Math.floor(boardSize / 2);
    if (board[center][center] === '') {
        return { row: center, col: center };
    }
    
    // Look for positions near existing pieces
    const positions = [];
    for (let row = 0; row < boardSize; row++) {
        for (let col = 0; col < boardSize; col++) {
            if (board[row][col] !== '') continue;
            
            let priority = 0;
            
            // Check adjacency
            for (let i = -1; i <= 1; i++) {
                for (let j = -1; j <= 1; j++) {
                    if (i === 0 && j === 0) continue;
                    
                    const r = row + i;
                    const c = col + j;
                    
                    if (r >= 0 && r < boardSize && c >= 0 && c < boardSize && 
                        board[r][c] !== '') {
                        priority++;
                    }
                }
            }
            
            if (priority > 0) {
                positions.push({ row, col, priority });
            }
        }
    }
    
    if (positions.length > 0) {
        positions.sort((a, b) => b.priority - a.priority);
        return { row: positions[0].row, col: positions[0].col };
    }
    
    // Fallback to random
    return getEasyAIMove();
}

// Get all possible moves
function getAllPossibleMoves() {
    const moves = [];
    for (let row = 0; row < boardSize; row++) {
        for (let col = 0; col < boardSize; col++) {
            if (board[row][col] === '') {
                moves.push({ row, col });
            }
        }
    }
    return moves;
}

// Check win
function checkWin(row, col, player) {
    if (!player) return false;
    
    const directions = [[0,1],[1,0],[1,1],[1,-1]];
    
    for (const [dx, dy] of directions) {
        let count = 1;
        
        // Positive direction
        for (let i = 1; i < 5; i++) {
            const r = row + i * dx;
            const c = col + i * dy;
            if (r < 0 || r >= boardSize || c < 0 || c >= boardSize || 
                board[r][c] !== player) break;
            count++;
        }
        
        // Negative direction
        for (let i = 1; i < 5; i++) {
            const r = row - i * dx;
            const c = col - i * dy;
            if (r < 0 || r >= boardSize || c < 0 || c >= boardSize || 
                board[r][c] !== player) break;
            count++;
        }
        
        if (count >= 5) {
            highlightWinningLine(row, col, dx, dy, player);
            return true;
        }
    }
    
    return false;
}

// Check board winner
function checkBoardWinner() {
    for (let row = 0; row < boardSize; row++) {
        for (let col = 0; col < boardSize; col++) {
            if (board[row][col] !== '') {
                if (checkWin(row, col, board[row][col])) {
                    return board[row][col];
                }
            }
        }
    }
    return null;
}

// Check draw
function checkDraw() {
    for (let row = 0; row < boardSize; row++) {
        for (let col = 0; col < boardSize; col++) {
            if (board[row][col] === '') return false;
        }
    }
    return true;
}

// Check board draw
function checkBoardDraw() {
    return checkDraw();
}

// Highlight winning line
function highlightWinningLine(row, col, dx, dy, player) {
    const cells = [];
    
    // Find all cells in the winning line
    for (let i = -4; i <= 4; i++) {
        const r = row + i * dx;
        const c = col + i * dy;
        
        if (r >= 0 && r < boardSize && c >= 0 && c < boardSize && 
            board[r][c] === player) {
            cells.push({ row: r, col: c });
        }
    }
    
    // Find the 5 consecutive cells
    let winningCells = [];
    for (let i = 0; i <= cells.length - 5; i++) {
        const slice = cells.slice(i, i + 5);
        let consecutive = true;
        
        for (let j = 1; j < 5; j++) {
            if (slice[j].row !== slice[j-1].row + dx || 
                slice[j].col !== slice[j-1].col + dy) {
                consecutive = false;
                break;
            }
        }
        
        if (consecutive) {
            winningCells = slice;
            break;
        }
    }
    
    // Highlight cells
    winningCells.forEach(cell => {
        const cellEl = getCellElement(cell.row, cell.col);
        cellEl.classList.add('winning-cell');
    });
    
    // Draw line
    drawWinningLine(winningCells, dx, dy);
}

// Draw winning line
function drawWinningLine(cells, dx, dy) {
    if (cells.length < 5) return;
    
    const first = cells[0];
    const last = cells[cells.length - 1];
    const cellSize = boardElement.clientWidth / boardSize;
    
    const line = document.createElement('div');
    line.className = 'winning-line';
    
    if (dx === 0 && dy === 1) {
        // Horizontal
        line.style.top = `${(first.row + 0.5) * cellSize}px`;
        line.style.left = `${(first.col + 0.1) * cellSize}px`;
        line.style.width = `${(last.col - first.col + 0.8) * cellSize}px`;
        line.style.height = '8px';
    } else if (dx === 1 && dy === 0) {
        // Vertical
        line.style.top = `${(first.row + 0.1) * cellSize}px`;
        line.style.left = `${(first.col + 0.5) * cellSize}px`;
        line.style.width = '8px';
        line.style.height = `${(last.row - first.row + 0.8) * cellSize}px`;
    } else {
        // Diagonal
        line.style.top = `${(first.row + 0.5) * cellSize}px`;
        line.style.left = `${(first.col + 0.5) * cellSize}px`;
        line.style.width = `${Math.sqrt(
            Math.pow((last.col - first.col) * cellSize, 2) + 
            Math.pow((last.row - first.row) * cellSize, 2)
        )}px`;
        line.style.height = '8px';
        
        const angle = Math.atan2(
            (last.row - first.row) * cellSize,
            (last.col - first.col) * cellSize
        ) * 180 / Math.PI;
        
        line.style.transform = `rotate(${angle}deg)`;
        line.style.transformOrigin = '0 0';
    }
    
    boardElement.parentElement.appendChild(line);
}

// End game
function endGame(result) {
    gameActive = false;
    
    // Update scores
    updateScores(result);
    
    // Play sound
    if (soundEnabled) {
        if (result === 'X') playSound('win');
        else if (result === 'O') playSound('lose');
        else playSound('draw');
    }
    
    // Show confetti for win
    if (result !== 'draw') {
        createConfetti();
    }
    
    // Update status
    if (result === 'draw') {
        statusElement.innerHTML = `<i class="fas fa-handshake"></i> Hòa!`;
    } else {
        statusElement.innerHTML = `<i class="fas fa-trophy"></i> ${result} thắng!`;
    }
}

// Update scores
function updateScores(winner) {
    scores.total++;
    
    if (winner === 'X') {
        scores.X++;
        scores.totalTime += Date.now() - gameStartTime;
    } else if (winner === 'O') {
        scores.O++;
        scores.totalTime += Date.now() - gameStartTime;
    } else if (winner === 'draw') {
        scores.draws++;
        scores.totalTime += Date.now() - gameStartTime;
    }
    
    updateStats();
    saveScores();
}

// Update stats
function updateStats() {
    scoreXElement.textContent = scores.X;
    scoreOElement.textContent = scores.O;
    winsXElement.textContent = scores.X;
    winsOElement.textContent = scores.O;
    drawsElement.textContent = scores.draws;
    totalGamesElement.textContent = scores.total;
    
    const winRate = scores.total > 0 ? 
        Math.round((scores.X / scores.total) * 100) : 0;
    winRateElement.textContent = `${winRate}%`;
    
    const avgTime = scores.total > 0 ? 
        Math.round(scores.totalTime / scores.total / 1000) : 0;
    const minutes = Math.floor(avgTime / 60);
    const seconds = avgTime % 60;
    avgTimeElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// Update UI
function updateUI() {
    updateStatus();
    updatePlayerTurn();
    updateTimers();
}

// Update status
function updateStatus() {
    if (!gameActive) return;
    
    if (gameMode === 'ai') {
        statusElement.innerHTML = currentPlayer === 'X' ? 
            `<i class="fas fa-user"></i> Lượt của bạn (X)` : 
            `<i class="fas fa-robot"></i> Máy tính đang suy nghĩ...`;
    } else {
        statusElement.innerHTML = `<i class="fas fa-user"></i> Lượt của ${currentPlayer}`;
    }
}

// Update player turn
function updatePlayerTurn() {
    currentTurnElement.textContent = currentPlayer;
    
    if (currentPlayer === 'X') {
        playerXElement.classList.add('active');
        playerOElement.classList.remove('active');
    } else {
        playerXElement.classList.remove('active');
        playerOElement.classList.add('active');
    }
}

// Add move to history
function addMoveToHistory(move) {
    if (movesListElement.querySelector('.empty-moves')) {
        movesListElement.innerHTML = '';
    }
    
    const moveElement = document.createElement('div');
    moveElement.className = 'move-item';
    moveElement.innerHTML = `
        <div class="move-info">
            <span class="move-player">${move.player}</span>
            <span class="move-coords">(${move.row}, ${move.col})</span>
        </div>
        <div class="move-time">${formatTime(move.time)}</div>
    `;
    
    movesListElement.prepend(moveElement);
    
    // Limit history
    if (movesListElement.children.length > 20) {
        movesListElement.removeChild(movesListElement.lastChild);
    }
}

// Format time
function formatTime(ms) {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// Start timers
function startTimers() {
    gameStartTime = Date.now();
    playerTimers = { X: 0, O: 0 };
}

// Update player timers
function updatePlayerTimers() {
    if (!gameStartTime) return;
    
    const now = Date.now();
    const elapsed = now - gameStartTime;
    
    if (currentPlayer === 'X') {
        playerTimers.X += elapsed;
    } else {
        playerTimers.O += elapsed;
    }
    
    gameStartTime = now;
    updateTimers();
}

// Update timers display
function updateTimers() {
    if (!gameStartTime) return;
    
    const now = Date.now();
    const totalElapsed = now - gameStartTime;
    
    // Update game timer
    const totalSeconds = Math.floor(totalElapsed / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    gameTimerElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    // Update player timers
    const xTime = currentPlayer === 'X' ? playerTimers.X + totalElapsed : playerTimers.X;
    const oTime = currentPlayer === 'O' ? playerTimers.O + totalElapsed : playerTimers.O;
    
    timeXElement.textContent = formatTime(xTime);
    timeOElement.textContent = formatTime(oTime);
}

// Game loop
function gameLoop() {
    if (gameActive) {
        updateTimers();
    }
    requestAnimationFrame(gameLoop);
}

// Get cell element
function getCellElement(row, col) {
    const index = row * boardSize + col;
    return boardElement.children[index];
}

// Play sound
function playSound(type) {
    if (!soundEnabled) return;
    
    const sounds = {
        click: clickSound,
        win: winSound,
        lose: loseSound,
        draw: drawSound
    };
    
    const sound = sounds[type];
    if (sound) {
        sound.currentTime = 0;
        sound.play().catch(e => console.log('Audio play failed:', e));
    }
}

// Create confetti
function createConfetti() {
    const container = document.querySelector('.confetti-container');
    const colors = ['#4361ee', '#3a0ca3', '#4cc9f0', '#f72585', '#2ec4b6'];
    
    for (let i = 0; i < 150; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = `${Math.random() * 100}%`;
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDuration = `${Math.random() * 3 + 2}s`;
        confetti.style.animationDelay = `${Math.random() * 2}s`;
        
        container.appendChild(confetti);
        
        // Remove after animation
        setTimeout(() => {
            confetti.remove();
        }, 5000);
    }
}

// Save game state
function saveGameState() {
    const state = {
        board,
        boardSize,
        currentPlayer,
        gameActive,
        moveHistory,
        playerTimers,
        gameStartTime: gameStartTime ? Date.now() - gameStartTime : null
    };
    
    localStorage.setItem('caro_game_state', JSON.stringify(state));
}

// Load game state
function loadGameState() {
    const saved = localStorage.getItem('caro_game_state');
    if (!saved) return false;
    
    try {
        const state = JSON.parse(saved);
        
        // Restore game state
        boardSize = state.boardSize || 15;
        boardSizeSelect.value = boardSize;
        createBoard();
        
        if (state.board && state.board.length === boardSize) {
            board = state.board;
            
            // Restore board UI
            for (let row = 0; row < boardSize; row++) {
                for (let col = 0; col < boardSize; col++) {
                    const cell = getCellElement(row, col);
                    if (board[row][col]) {
                        cell.classList.add(board[row][col].toLowerCase());
                    }
                }
            }
        }
        
        currentPlayer = state.currentPlayer || 'X';
        gameActive = state.gameActive !== false;
        moveHistory = state.moveHistory || [];
        playerTimers = state.playerTimers || { X: 0, O: 0 };
        
        if (state.gameStartTime) {
            gameStartTime = Date.now() - state.gameStartTime;
        } else {
            gameStartTime = Date.now();
        }
        
        // Restore move history
        movesListElement.innerHTML = '';
        moveHistory.forEach(move => addMoveToHistory(move));
        if (moveHistory.length === 0) {
            movesListElement.innerHTML = '<div class="empty-moves">Chưa có nước đi nào</div>';
        }
        
        updateUI();
        return true;
    } catch (e) {
        console.error('Failed to load game state:', e);
        return false;
    }
}

// Save scores
function saveScores() {
    localStorage.setItem('caro_scores', JSON.stringify(scores));
}

// Load scores
function loadScores() {
    const saved = localStorage.getItem('caro_scores');
    if (saved) {
        try {
            scores = JSON.parse(saved);
            updateStats();
        } catch (e) {
            console.error('Failed to load scores:', e);
        }
    }
}

// Save settings
function saveSettings() {
    const settings = {
        soundEnabled,
        theme,
        animationSpeed,
        showHints,
        autoSave,
        difficulty,
        gameMode
    };
    
    localStorage.setItem('caro_settings', JSON.stringify(settings));
}

// Load settings
function loadSettings() {
    const saved = localStorage.getItem('caro_settings');
    if (saved) {
        try {
            const settings = JSON.parse(saved);
            
            soundEnabled = settings.soundEnabled !== false;
            theme = settings.theme || 'light';
            animationSpeed = settings.animationSpeed || 5;
            showHints = settings.showHints !== false;
            autoSave = settings.autoSave !== false;
            difficulty = settings.difficulty || 'medium';
            gameMode = settings.gameMode || 'ai';
            
            // Apply settings
            applySettings();
        } catch (e) {
            console.error('Failed to load settings:', e);
        }
    }
}

// Apply settings
function applySettings() {
    // Apply theme
    document.documentElement.setAttribute('data-theme', theme);
    
    // Update theme button icon
    const themeIcon = themeToggleButton.querySelector('i');
    themeIcon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    
    // Update sound button icon
    const soundIcon = soundToggleButton.querySelector('i');
    soundIcon.className = soundEnabled ? 'fas fa-volume-up' : 'fas fa-volume-mute';
    
    // Update difficulty buttons
    difficultyButtons.forEach(btn => {
        if (btn.dataset.level === difficulty) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    // Update animation speed
    document.documentElement.style.setProperty('--transition', `all ${0.3 / animationSpeed * 5}s ease`);
}

// Event Listeners
newGameButton.addEventListener('click', initGame);

changeModeButton.addEventListener('click', () => {
    gameMode = gameMode === 'ai' ? 'two-player' : 'ai';
    
    if (gameMode === 'ai') {
        changeModeButton.innerHTML = `<i class="fas fa-user-friends"></i><span>Chế độ</span>`;
        document.querySelector('.player-o .player-name').textContent = 'Máy tính';
        document.querySelector('.player-o .player-type').textContent = 'AI';
        
        // If it's AI's turn, make a move
        if (currentPlayer === 'O' && gameActive) {
            setTimeout(makeAIMove, 500);
        }
    } else {
        changeModeButton.innerHTML = `<i class="fas fa-robot"></i><span>Chế độ</span>`;
        document.querySelector('.player-o .player-name').textContent = 'Người chơi O';
        document.querySelector('.player-o .player-type').textContent = 'Con người';
    }
    
    updateStatus();
    saveSettings();
});

undoButton.addEventListener('click', () => {
    if (moveHistory.length === 0 || !gameActive) return;
    
    const lastMove = moveHistory.pop();
    board[lastMove.row][lastMove.col] = '';
    
    const cell = getCellElement(lastMove.row, lastMove.col);
    cell.classList.remove('x', 'o');
    
    // Remove from history UI
    if (movesListElement.children.length > 0) {
        movesListElement.removeChild(movesListElement.firstChild);
    }
    
    if (moveHistory.length === 0) {
        movesListElement.innerHTML = '<div class="empty-moves">Chưa có nước đi nào</div>';
    }
    
    // Switch back to previous player
    currentPlayer = lastMove.player;
    updateUI();
    
    // Remove winning line if exists
    document.querySelectorAll('.winning-line').forEach(el => el.remove());
    document.querySelectorAll('.winning-cell').forEach(el => el.classList.remove('winning-cell'));
    
    // If game was over, reactivate it
    if (!gameActive) {
        gameActive = true;
        updateStatus();
    }
});

resetButton.addEventListener('click', () => {
    if (confirm('Bạn có chắc chắn muốn đặt lại toàn bộ trò chơi? Điểm số cũng sẽ bị xóa.')) {
        scores = { X: 0, O: 0, draws: 0, total: 0, totalTime: 0 };
        saveScores();
        initGame();
    }
});

soundToggleButton.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    const icon = soundToggleButton.querySelector('i');
    icon.className = soundEnabled ? 'fas fa-volume-up' : 'fas fa-volume-mute';
    saveSettings();
});

themeToggleButton.addEventListener('click', () => {
    theme = theme === 'light' ? 'dark' : 'light';
    applySettings();
    saveSettings();
});

boardSizeSelect.addEventListener('change', initGame);

difficultyButtons.forEach(button => {
    button.addEventListener('click', () => {
        difficultyButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        difficulty = button.dataset.level;
        saveSettings();
        
        // If it's AI's turn, make a move with new difficulty
        if (gameMode === 'ai' && currentPlayer === 'O' && gameActive) {
            setTimeout(makeAIMove, 500);
        }
    });
});

// Modal events
themeToggleButton.addEventListener('dblclick', () => {
    settingsModal.classList.add('active');
});

modalClose.addEventListener('click', () => {
    settingsModal.classList.remove('active');
});

saveSettingsButton.addEventListener('click', () => {
    // Save modal settings
    animationSpeed = parseInt(document.getElementById('animation-speed').value);
    showHints = document.getElementById('show-hints').checked;
    autoSave = document.getElementById('auto-save').checked;
    
    applySettings();
    saveSettings();
    
    settingsModal.classList.remove('active');
});

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    if (e.target === settingsModal) {
        settingsModal.classList.remove('active');
    }
});

// Load saved game on startup
window.addEventListener('load', () => {
    if (!loadGameState()) {
        initGame();
    }
    
    // Auto-save before unload
    window.addEventListener('beforeunload', () => {
        if (autoSave && gameActive) {
            saveGameState();
        }
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'r' && e.ctrlKey) {
            e.preventDefault();
            initGame();
        } else if (e.key === 'z' && e.ctrlKey) {
            e.preventDefault();
            undoButton.click();
        } else if (e.key === 'Escape') {
            settingsModal.classList.remove('active');
        }
    });
});

// Touch device optimizations
if ('ontouchstart' in window) {
    // Prevent zoom on double tap
    let lastTouchEnd = 0;
    document.addEventListener('touchend', (e) => {
        const now = Date.now();
        if (now - lastTouchEnd <= 300) {
            e.preventDefault();
        }
        lastTouchEnd = now;
    }, false);
    
    // Add touch feedback
    document.addEventListener('touchstart', () => {}, { passive: true });
}