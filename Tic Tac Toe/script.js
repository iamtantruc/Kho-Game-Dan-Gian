document.addEventListener('DOMContentLoaded', function() {
    // Các phần tử DOM
    const gameBoard = document.getElementById('game-board');
    const cells = document.querySelectorAll('.cell');
    const turnElement = document.getElementById('turn');
    const xWinsElement = document.getElementById('x-wins');
    const oWinsElement = document.getElementById('o-wins');
    const drawsElement = document.getElementById('draws');
    const resetBtn = document.getElementById('reset-btn');
    const undoBtn = document.getElementById('undo-btn');
    const switchBtn = document.getElementById('switch-btn');
    const modeButtons = document.querySelectorAll('.mode-btn');
    const playerX = document.getElementById('player-x');
    const playerO = document.getElementById('player-o');
    
    // Biến game
    let board = ['', '', '', '', '', '', '', '', ''];
    let currentPlayer = 'X';
    let gameActive = true;
    let gameMode = 'player'; // 'player', 'easy', 'hard'
    let xWins = 0;
    let oWins = 0;
    let draws = 0;
    let moveHistory = [];
    let vsComputer = false;
    let computerPlayer = 'O';
    
    // Điều kiện thắng
    const winConditions = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // Hàng ngang
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // Hàng dọc
        [0, 4, 8], [2, 4, 6]             // Đường chéo
    ];
    
    // Khởi tạo game
    function initGame() {
        board = ['', '', '', '', '', '', '', '', ''];
        currentPlayer = 'X';
        gameActive = true;
        moveHistory = [];
        
        // Cập nhật UI
        updateBoard();
        updateTurn();
        updatePlayers();
        
        // Reset nút undo
        undoBtn.disabled = true;
        
        // Nếu chế độ vs máy và máy đi trước
        if (vsComputer && computerPlayer === 'X') {
            setTimeout(computerMove, 500);
        }
    }
    
    // Xử lý khi nhấn vào ô
    function handleCellClick(e) {
        const cell = e.target;
        const cellIndex = parseInt(cell.getAttribute('data-cell'));
        
        // Kiểm tra ô hợp lệ
        if (board[cellIndex] !== '' || !gameActive) {
            return;
        }
        
        // Lưu trạng thái trước khi đi
        moveHistory.push({
            board: [...board],
            player: currentPlayer
        });
        
        // Đánh dấu ô
        board[cellIndex] = currentPlayer;
        
        // Cập nhật UI
        updateBoard();
        
        // Kiểm tra kết thúc game
        checkResult();
        
        // Chuyển lượt
        if (gameActive) {
            currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
            updateTurn();
            updatePlayers();
            
            // Nếu chế độ vs máy
            if (vsComputer && gameActive) {
                setTimeout(computerMove, 500);
            }
        }
        
        // Kích hoạt nút undo
        undoBtn.disabled = false;
    }
    
    // Cập nhật bảng
    function updateBoard() {
        cells.forEach((cell, index) => {
            cell.textContent = board[index];
            cell.className = 'cell';
            
            if (board[index] === 'X') {
                cell.classList.add('x');
            } else if (board[index] === 'O') {
                cell.classList.add('o');
            }
        });
    }
    
    // Cập nhật lượt chơi
    function updateTurn() {
        turnElement.textContent = currentPlayer;
        turnElement.style.color = currentPlayer === 'X' ? '#ef4444' : '#fbbf24';
    }
    
    // Cập nhật người chơi
    function updatePlayers() {
        if (currentPlayer === 'X') {
            playerX.classList.add('active');
            playerO.classList.remove('active');
        } else {
            playerX.classList.remove('active');
            playerO.classList.add('active');
        }
    }
    
    // Kiểm tra kết quả
    function checkResult() {
        let roundWon = false;
        let winningCells = [];
        
        // Kiểm tra điều kiện thắng
        for (let i = 0; i < winConditions.length; i++) {
            const [a, b, c] = winConditions[i];
            
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                roundWon = true;
                winningCells = [a, b, c];
                break;
            }
        }
        
        if (roundWon) {
            // Có người thắng
            gameActive = false;
            highlightWinningCells(winningCells);
            
            // Cập nhật số lần thắng
            if (currentPlayer === 'X') {
                xWins++;
                xWinsElement.textContent = xWins;
                showMessage('Người chơi X thắng!', 'win');
            } else {
                oWins++;
                oWinsElement.textContent = oWins;
                showMessage('Người chơi O thắng!', 'win');
            }
            
            return;
        }
        
        // Kiểm tra hòa
        if (!board.includes('')) {
            gameActive = false;
            draws++;
            drawsElement.textContent = draws;
            showMessage('Trận đấu hòa!', 'draw');
        }
    }
    
    // Làm nổi bật ô thắng
    function highlightWinningCells(cells) {
        cells.forEach(index => {
            document.querySelector(`.cell[data-cell="${index}"]`).classList.add('win');
        });
    }
    
    // Di chuyển của máy
    function computerMove() {
        if (!gameActive) return;
        
        let move;
        
        if (gameMode === 'easy') {
            // Chế độ dễ: chọn ngẫu nhiên
            move = getRandomMove();
        } else {
            // Chế độ khó: sử dụng thuật toán minimax
            move = getBestMove();
        }
        
        if (move !== -1) {
            // Lưu trạng thái trước khi đi
            moveHistory.push({
                board: [...board],
                player: currentPlayer
            });
            
            // Đánh dấu ô
            board[move] = currentPlayer;
            
            // Cập nhật UI
            updateBoard();
            
            // Kiểm tra kết thúc game
            checkResult();
            
            // Chuyển lượt
            if (gameActive) {
                currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
                updateTurn();
                updatePlayers();
            }
            
            // Kích hoạt nút undo
            undoBtn.disabled = false;
        }
    }
    
    // Lấy nước đi ngẫu nhiên
    function getRandomMove() {
        const availableMoves = [];
        
        board.forEach((cell, index) => {
            if (cell === '') {
                availableMoves.push(index);
            }
        });
        
        if (availableMoves.length === 0) return -1;
        
        const randomIndex = Math.floor(Math.random() * availableMoves.length);
        return availableMoves[randomIndex];
    }
    
    // Lấy nước đi tốt nhất (Minimax algorithm)
    function getBestMove() {
        // Kiểm tra nếu máy có thể thắng ngay
        for (let i = 0; i < board.length; i++) {
            if (board[i] === '') {
                board[i] = computerPlayer;
                if (checkWinner(board) === computerPlayer) {
                    board[i] = '';
                    return i;
                }
                board[i] = '';
            }
        }
        
        // Kiểm tra nếu đối thủ có thể thắng ngay
        const humanPlayer = computerPlayer === 'X' ? 'O' : 'X';
        for (let i = 0; i < board.length; i++) {
            if (board[i] === '') {
                board[i] = humanPlayer;
                if (checkWinner(board) === humanPlayer) {
                    board[i] = '';
                    return i;
                }
                board[i] = '';
            }
        }
        
        // Ưu tiên ô trung tâm
        if (board[4] === '') return 4;
        
        // Ưu tiên ô góc
        const corners = [0, 2, 6, 8];
        const availableCorners = corners.filter(i => board[i] === '');
        if (availableCorners.length > 0) {
            return availableCorners[Math.floor(Math.random() * availableCorners.length)];
        }
        
        // Chọn ô cạnh
        const edges = [1, 3, 5, 7];
        const availableEdges = edges.filter(i => board[i] === '');
        if (availableEdges.length > 0) {
            return availableEdges[Math.floor(Math.random() * availableEdges.length)];
        }
        
        return -1;
    }
    
    // Kiểm tra người thắng
    function checkWinner(boardState) {
        for (let i = 0; i < winConditions.length; i++) {
            const [a, b, c] = winConditions[i];
            
            if (boardState[a] && boardState[a] === boardState[b] && boardState[a] === boardState[c]) {
                return boardState[a];
            }
        }
        
        return null;
    }
    
    // Quay lại lượt trước
    function undoMove() {
        if (moveHistory.length === 0 || !gameActive) return;
        
        // Lấy trạng thái trước đó
        const lastState = moveHistory.pop();
        board = lastState.board;
        currentPlayer = lastState.player;
        
        // Cập nhật UI
        updateBoard();
        updateTurn();
        updatePlayers();
        
        // Kích hoạt lại game nếu đã kết thúc
        gameActive = true;
        
        // Vô hiệu hóa nút undo nếu không còn lịch sử
        if (moveHistory.length === 0) {
            undoBtn.disabled = true;
        }
        
        // Nếu vs máy và máy vừa đi, xóa thêm một lượt nữa
        if (vsComputer && currentPlayer === computerPlayer && moveHistory.length > 0) {
            const computerState = moveHistory.pop();
            board = computerState.board;
            currentPlayer = computerState.player;
            
            updateBoard();
            updateTurn();
            updatePlayers();
            
            if (moveHistory.length === 0) {
                undoBtn.disabled = true;
            }
        }
    }
    
    // Đổi lượt
    function switchTurn() {
        if (!gameActive || board.filter(cell => cell !== '').length > 0) {
            showMessage('Chỉ có thể đổi lượt khi bắt đầu ván mới!', 'warning');
            return;
        }
        
        currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
        updateTurn();
        updatePlayers();
        
        // Nếu vs máy và máy đi trước
        if (vsComputer && currentPlayer === computerPlayer) {
            setTimeout(computerMove, 500);
        }
    }
    
    // Thay đổi chế độ chơi
    function changeMode(mode) {
        gameMode = mode;
        vsComputer = mode !== 'player';
        
        // Cập nhật nút active
        modeButtons.forEach(btn => {
            if (btn.dataset.mode === mode) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        
        // Khởi tạo game mới
        initGame();
    }
    
    // Hiển thị thông báo
    function showMessage(text, type) {
        // Xóa thông báo cũ nếu có
        hideMessage();
        
        const message = document.createElement('div');
        message.id = 'game-message';
        message.innerHTML = `
            <div class="message-content ${type}">
                <h3>${type === 'win' ? 'Chiến thắng!' : type === 'draw' ? 'Hòa!' : 'Thông báo'}</h3>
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
                background: #0c4a6e;
                padding: 40px;
                border-radius: 15px;
                text-align: center;
                max-width: 500px;
                width: 90%;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
            }
            
            .message-content.win {
                border: 3px solid #22c55e;
            }
            
            .message-content.draw {
                border: 3px solid #a3a3a3;
            }
            
            .message-content.warning {
                border: 3px solid #f59e0b;
            }
            
            .message-content h3 {
                font-size: 1.8rem;
                margin-bottom: 15px;
            }
            
            .message-content.win h3 {
                color: #22c55e;
            }
            
            .message-content.draw h3 {
                color: #a3a3a3;
            }
            
            .message-content.warning h3 {
                color: #f59e0b;
            }
            
            .message-content p {
                color: #ccc;
                margin-bottom: 25px;
                font-size: 1.1rem;
                line-height: 1.5;
            }
            
            #close-message {
                background: linear-gradient(to right, #0ea5e9 0%, #38bdf8 100%);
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
                box-shadow: 0 5px 15px rgba(14, 165, 233, 0.4);
            }
        `;
        
        document.head.appendChild(style);
        document.body.appendChild(message);
        
        // Thêm sự kiện cho nút đóng
        document.getElementById('close-message').addEventListener('click', hideMessage);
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
    
    // Thêm sự kiện cho các ô
    cells.forEach(cell => {
        cell.addEventListener('click', handleCellClick);
    });
    
    // Thêm sự kiện cho các nút
    resetBtn.addEventListener('click', initGame);
    undoBtn.addEventListener('click', undoMove);
    switchBtn.addEventListener('click', switchTurn);
    
    // Thêm sự kiện cho nút chế độ
    modeButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            changeMode(this.dataset.mode);
        });
    });
    
    // Khởi tạo game lần đầu
    initGame();
});