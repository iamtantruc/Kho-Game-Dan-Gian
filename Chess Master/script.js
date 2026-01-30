// Game cờ vua với đầy đủ tính năng logic chuyên sâu
document.addEventListener('DOMContentLoaded', () => {
    // Khởi tạo biến toàn cục
    let board = [];
    let currentPlayer = 'white';
    let selectedSquare = null;
    let possibleMoves = [];
    let gameHistory = [];
    let capturedPieces = { white: [], black: [] };
    let moveCount = 0;
    let isFlipped = false;
    let gameMode = 'pvp'; // pvp, pvai, aivai
    let aiDifficulty = 'medium'; // easy, medium, hard
    let gameActive = true;
    let whiteTime = 600; // 10 phút
    let blackTime = 600;
    let timerInterval = null;
    let moveHistory = [];
    let lastMove = null;
    let checkSquare = null;
    let isCheckmate = false;
    
    // Khởi tạo bàn cờ
    const initializeBoard = () => {
        board = [];
        
        // Tạo bàn cờ 8x8
        for (let row = 0; row < 8; row++) {
            board[row] = [];
            for (let col = 0; col < 8; col++) {
                board[row][col] = null;
            }
        }
        
        // Đặt quân trắng
        board[7][0] = { type: 'rook', color: 'white', hasMoved: false };
        board[7][1] = { type: 'knight', color: 'white', hasMoved: false };
        board[7][2] = { type: 'bishop', color: 'white', hasMoved: false };
        board[7][3] = { type: 'queen', color: 'white', hasMoved: false };
        board[7][4] = { type: 'king', color: 'white', hasMoved: false };
        board[7][5] = { type: 'bishop', color: 'white', hasMoved: false };
        board[7][6] = { type: 'knight', color: 'white', hasMoved: false };
        board[7][7] = { type: 'rook', color: 'white', hasMoved: false };
        for (let col = 0; col < 8; col++) {
            board[6][col] = { type: 'pawn', color: 'white', hasMoved: false };
        }
        
        // Đặt quân đen
        board[0][0] = { type: 'rook', color: 'black', hasMoved: false };
        board[0][1] = { type: 'knight', color: 'black', hasMoved: false };
        board[0][2] = { type: 'bishop', color: 'black', hasMoved: false };
        board[0][3] = { type: 'queen', color: 'black', hasMoved: false };
        board[0][4] = { type: 'king', color: 'black', hasMoved: false };
        board[0][5] = { type: 'bishop', color: 'black', hasMoved: false };
        board[0][6] = { type: 'knight', color: 'black', hasMoved: false };
        board[0][7] = { type: 'rook', color: 'black', hasMoved: false };
        for (let col = 0; col < 8; col++) {
            board[1][col] = { type: 'pawn', color: 'black', hasMoved: false };
        }
        
        gameHistory = [JSON.parse(JSON.stringify(board))];
        moveHistory = [];
        moveCount = 0;
        capturedPieces = { white: [], black: [] };
        lastMove = null;
        checkSquare = null;
        isCheckmate = false;
        updateMoveHistoryDisplay();
        updateCapturedPieces();
    };
    
    // Vẽ bàn cờ
    const renderBoard = () => {
        const chessboard = document.getElementById('chessboard');
        chessboard.innerHTML = '';
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const square = document.createElement('div');
                const displayRow = isFlipped ? 7 - row : row;
                const displayCol = isFlipped ? 7 - col : col;
                
                square.classList.add('square');
                square.classList.add((row + col) % 2 === 0 ? 'light' : 'dark');
                square.dataset.row = displayRow;
                square.dataset.col = displayCol;
                
                // Thêm tọa độ
                if (displayRow === 7 && !isFlipped || displayRow === 0 && isFlipped) {
                    const fileCoord = document.createElement('div');
                    fileCoord.classList.add('coordinates', 'file');
                    fileCoord.textContent = String.fromCharCode(97 + displayCol); // a-h
                    square.appendChild(fileCoord);
                }
                
                if (displayCol === 0 && !isFlipped || displayCol === 7 && isFlipped) {
                    const rankCoord = document.createElement('div');
                    rankCoord.classList.add('coordinates', 'rank');
                    rankCoord.textContent = 8 - displayRow; // 1-8
                    square.appendChild(rankCoord);
                }
                
                // Đánh dấu ô được chọn
                if (selectedSquare && selectedSquare.row === displayRow && selectedSquare.col === displayCol) {
                    square.classList.add('selected');
                }
                
                // Đánh dấu ô có thể di chuyển đến
                if (possibleMoves.some(move => move.row === displayRow && move.col === displayCol)) {
                    const moveInfo = possibleMoves.find(move => move.row === displayRow && move.col === displayCol);
                    if (moveInfo.isCapture) {
                        square.classList.add('possible-capture');
                    } else {
                        square.classList.add('possible-move');
                    }
                }
                
                // Đánh dấu ô vừa di chuyển
                if (lastMove && (
                    (lastMove.from.row === displayRow && lastMove.from.col === displayCol) ||
                    (lastMove.to.row === displayRow && lastMove.to.col === displayCol)
                )) {
                    square.classList.add('last-move');
                }
                
                // Đánh dấu vua đang bị chiếu
                if (checkSquare && checkSquare.row === displayRow && checkSquare.col === displayCol) {
                    square.classList.add('check');
                }
                
                // Thêm quân cờ
                const piece = board[row][col];
                if (piece) {
                    const pieceElement = document.createElement('div');
                    pieceElement.classList.add('piece');
                    pieceElement.classList.add(`${piece.color}-piece`);
                    
                    // Sử dụng biểu tượng Unicode cho quân cờ
                    const pieceSymbols = {
                        king: '♔',
                        queen: '♕',
                        rook: '♖',
                        bishop: '♗',
                        knight: '♘',
                        pawn: '♙'
                    };
                    
                    // Đổi biểu tượng cho quân đen
                    const blackSymbols = {
                        king: '♚',
                        queen: '♛',
                        rook: '♜',
                        bishop: '♝',
                        knight: '♞',
                        pawn: '♟'
                    };
                    
                    pieceElement.textContent = piece.color === 'white' 
                        ? pieceSymbols[piece.type] 
                        : blackSymbols[piece.type];
                    
                    pieceElement.draggable = true;
                    pieceElement.dataset.row = row;
                    pieceElement.dataset.col = col;
                    
                    // Thêm hiệu ứng cho quân vừa phong cấp
                    if (piece.promoted) {
                        pieceElement.classList.add('promoted');
                    }
                    
                    // Sự kiện kéo thả
                    pieceElement.addEventListener('dragstart', handleDragStart);
                    pieceElement.addEventListener('dragend', handleDragEnd);
                    
                    square.appendChild(pieceElement);
                }
                
                // Sự kiện click
                square.addEventListener('click', () => handleSquareClick(displayRow, displayCol));
                square.addEventListener('dragover', handleDragOver);
                square.addEventListener('drop', handleDrop);
                
                chessboard.appendChild(square);
            }
        }
        
        // Cập nhật thông tin người chơi
        updatePlayerInfo();
    };
    
    // Xử lý click ô cờ
    const handleSquareClick = (row, col) => {
        if (!gameActive || isCheckmate) return;
        
        // Nếu đang chơi với AI và không phải lượt người chơi
        if ((gameMode === 'pvai' && currentPlayer === 'black') || gameMode === 'aivai') {
            return;
        }
        
        // Nếu ô được chọn có quân cờ của người chơi hiện tại
        const actualRow = isFlipped ? 7 - row : row;
        const actualCol = isFlipped ? 7 - col : col;
        const piece = board[actualRow][actualCol];
        
        if (piece && piece.color === currentPlayer) {
            // Chọn quân cờ
            selectedSquare = { row, col };
            possibleMoves = getPossibleMoves(row, col, piece);
            renderBoard();
        } 
        // Nếu đã chọn quân cờ và click vào ô hợp lệ để di chuyển
        else if (selectedSquare && possibleMoves.some(move => move.row === row && move.col === col)) {
            // Thực hiện di chuyển
            const moveInfo = possibleMoves.find(move => move.row === row && move.col === col);
            makeMove(selectedSquare.row, selectedSquare.col, row, col, moveInfo.specialMove);
            selectedSquare = null;
            possibleMoves = [];
            renderBoard();
            
            // Kiểm tra chiếu hết
            checkForCheckmate();
            
            // Nếu là chế độ chơi với AI, để AI đi
            if (gameActive && gameMode !== 'pvp' && !isCheckmate) {
                setTimeout(makeAIMove, 500);
            }
        } 
        // Bỏ chọn
        else {
            selectedSquare = null;
            possibleMoves = [];
            renderBoard();
        }
    };
    
    // Lấy các nước đi có thể của quân cờ (loại bỏ nước đi gây tự chiếu)
    const getPossibleMoves = (row, col, piece) => {
        const moves = [];
        const actualRow = isFlipped ? 7 - row : row;
        const actualCol = isFlipped ? 7 - col : col;
        
        // Lấy tất cả nước đi có thể
        let allMoves = [];
        switch (piece.type) {
            case 'pawn':
                allMoves = getPawnMoves(actualRow, actualCol, piece);
                break;
            case 'rook':
                allMoves = getRookMoves(actualRow, actualCol, piece);
                break;
            case 'knight':
                allMoves = getKnightMoves(actualRow, actualCol, piece);
                break;
            case 'bishop':
                allMoves = getBishopMoves(actualRow, actualCol, piece);
                break;
            case 'queen':
                allMoves = getQueenMoves(actualRow, actualCol, piece);
                break;
            case 'king':
                allMoves = getKingMoves(actualRow, actualCol, piece);
                break;
        }
        
        // Lọc bỏ các nước đi gây tự chiếu (vua bị tấn công sau khi di chuyển)
        for (const move of allMoves) {
            // Tạo bàn cờ tạm thời để kiểm tra
            const tempBoard = JSON.parse(JSON.stringify(board));
            const targetPiece = tempBoard[move.row][move.col];
            
            // Di chuyển trên bàn cờ tạm
            tempBoard[move.row][move.col] = tempBoard[actualRow][actualCol];
            tempBoard[actualRow][actualCol] = null;
            
            // Kiểm tra xem vua có bị chiếu sau nước đi này không
            if (!isKingInCheck(tempBoard, currentPlayer)) {
                moves.push(move);
            }
        }
        
        // Chuyển đổi tọa độ thực tế thành tọa độ hiển thị
        return moves.map(move => ({
            row: isFlipped ? 7 - move.row : move.row,
            col: isFlipped ? 7 - move.col : move.col,
            isCapture: move.isCapture,
            specialMove: move.specialMove
        }));
    };
    
    // Di chuyển tốt
    const getPawnMoves = (row, col, piece) => {
        const moves = [];
        const direction = piece.color === 'white' ? -1 : 1;
        const startRow = piece.color === 'white' ? 6 : 1;
        
        // Di chuyển tiến
        if (isValidSquare(row + direction, col) && !board[row + direction][col]) {
            moves.push({ row: row + direction, col, isCapture: false });
            
            // Di chuyển 2 ô từ vị trí ban đầu
            if (row === startRow && !board[row + 2 * direction][col]) {
                moves.push({ row: row + 2 * direction, col, isCapture: false });
            }
        }
        
        // Bắt quân chéo
        const captureCols = [col - 1, col + 1];
        for (const captureCol of captureCols) {
            if (isValidSquare(row + direction, captureCol)) {
                const targetPiece = board[row + direction][captureCol];
                if (targetPiece && targetPiece.color !== piece.color) {
                    moves.push({ 
                        row: row + direction, 
                        col: captureCol, 
                        isCapture: true 
                    });
                }
            }
        }
        
        return moves;
    };
    
    // Di chuyển xe
    const getRookMoves = (row, col, piece) => {
        const moves = [];
        const directions = [
            { dr: -1, dc: 0 }, // lên
            { dr: 1, dc: 0 },  // xuống
            { dr: 0, dc: -1 }, // trái
            { dr: 0, dc: 1 }   // phải
        ];
        
        for (const dir of directions) {
            let r = row + dir.dr;
            let c = col + dir.dc;
            
            while (isValidSquare(r, c)) {
                const targetPiece = board[r][c];
                
                if (!targetPiece) {
                    moves.push({ row: r, col: c, isCapture: false });
                } else {
                    if (targetPiece.color !== piece.color) {
                        moves.push({ row: r, col: c, isCapture: true });
                    }
                    break;
                }
                
                r += dir.dr;
                c += dir.dc;
            }
        }
        
        return moves;
    };
    
    // Di chuyển mã
    const getKnightMoves = (row, col, piece) => {
        const moves = [];
        const knightMoves = [
            { dr: -2, dc: -1 }, { dr: -2, dc: 1 },
            { dr: -1, dc: -2 }, { dr: -1, dc: 2 },
            { dr: 1, dc: -2 }, { dr: 1, dc: 2 },
            { dr: 2, dc: -1 }, { dr: 2, dc: 1 }
        ];
        
        for (const move of knightMoves) {
            const r = row + move.dr;
            const c = col + move.dc;
            
            if (isValidSquare(r, c)) {
                const targetPiece = board[r][c];
                
                if (!targetPiece) {
                    moves.push({ row: r, col: c, isCapture: false });
                } else if (targetPiece.color !== piece.color) {
                    moves.push({ row: r, col: c, isCapture: true });
                }
            }
        }
        
        return moves;
    };
    
    // Di chuyển tượng
    const getBishopMoves = (row, col, piece) => {
        const moves = [];
        const directions = [
            { dr: -1, dc: -1 }, // chéo trái lên
            { dr: -1, dc: 1 },  // chéo phải lên
            { dr: 1, dc: -1 },  // chéo trái xuống
            { dr: 1, dc: 1 }    // chéo phải xuống
        ];
        
        for (const dir of directions) {
            let r = row + dir.dr;
            let c = col + dir.dc;
            
            while (isValidSquare(r, c)) {
                const targetPiece = board[r][c];
                
                if (!targetPiece) {
                    moves.push({ row: r, col: c, isCapture: false });
                } else {
                    if (targetPiece.color !== piece.color) {
                        moves.push({ row: r, col: c, isCapture: true });
                    }
                    break;
                }
                
                r += dir.dr;
                c += dir.dc;
            }
        }
        
        return moves;
    };
    
    // Di chuyển hậu
    const getQueenMoves = (row, col, piece) => {
        // Hậu là sự kết hợp của xe và tượng
        return [...getRookMoves(row, col, piece), ...getBishopMoves(row, col, piece)];
    };
    
    // Di chuyển vua
    const getKingMoves = (row, col, piece) => {
        const moves = [];
        const kingMoves = [
            { dr: -1, dc: -1 }, { dr: -1, dc: 0 }, { dr: -1, dc: 1 },
            { dr: 0, dc: -1 },                     { dr: 0, dc: 1 },
            { dr: 1, dc: -1 },  { dr: 1, dc: 0 },  { dr: 1, dc: 1 }
        ];
        
        for (const move of kingMoves) {
            const r = row + move.dr;
            const c = col + move.dc;
            
            if (isValidSquare(r, c)) {
                const targetPiece = board[r][c];
                
                if (!targetPiece) {
                    moves.push({ row: r, col: c, isCapture: false });
                } else if (targetPiece.color !== piece.color) {
                    moves.push({ row: r, col: c, isCapture: true });
                }
            }
        }
        
        return moves;
    };
    
    // Kiểm tra ô hợp lệ
    const isValidSquare = (row, col) => {
        return row >= 0 && row < 8 && col >= 0 && col < 8;
    };
    
    // Thực hiện nước đi
    const makeMove = (fromRow, fromCol, toRow, toCol, specialMove = null) => {
        const actualFromRow = isFlipped ? 7 - fromRow : fromRow;
        const actualFromCol = isFlipped ? 7 - fromCol : fromCol;
        const actualToRow = isFlipped ? 7 - toRow : toRow;
        const actualToCol = isFlipped ? 7 - toCol : toCol;
        
        const piece = board[actualFromRow][actualFromCol];
        const targetPiece = board[actualToRow][actualToCol];
        
        // Kiểm tra nếu ăn vua
        if (targetPiece && targetPiece.type === 'king') {
            // THẮNG NGAY LẬP TỨC!
            const winner = piece.color === 'white' ? 'TRẮNG' : 'ĐEN';
            showVictoryMessage(`${winner} đã ăn VUA và CHIẾN THẮNG!`);
            isCheckmate = true;
            gameActive = false;
            clearInterval(timerInterval);
            return;
        }
        
        // Cập nhật lastMove
        lastMove = {
            from: { row: fromRow, col: fromCol },
            to: { row: toRow, col: toCol }
        };
        
        // Ghi lại nước đi
        const moveNotation = getMoveNotation(piece, actualFromRow, actualFromCol, actualToRow, actualToCol, targetPiece, specialMove);
        
        // Lưu quân bị bắt
        if (targetPiece) {
            capturedPieces[currentPlayer].push(targetPiece);
            updateCapturedPieces();
        }
        
        // Di chuyển quân
        board[actualToRow][actualToCol] = piece;
        board[actualFromRow][actualFromCol] = null;
        piece.hasMoved = true;
        
        // Xử lý phong cấp cho tốt
        if (piece.type === 'pawn' && (actualToRow === 0 || actualToRow === 7)) {
            board[actualToRow][actualToCol].type = 'queen';
            board[actualToRow][actualToCol].promoted = true;
            
            // Hiệu ứng phong cấp
            setTimeout(() => {
                const promotedSquares = document.querySelectorAll(`.square[data-row="${toRow}"][data-col="${toCol}"] .piece`);
                if (promotedSquares.length > 0) {
                    promotedSquares[0].classList.add('promoted');
                }
            }, 100);
        }
        
        // Thêm vào lịch sử
        moveHistory.push({
            from: { row: actualFromRow, col: actualFromCol },
            to: { row: actualToRow, col: actualToCol },
            piece: { ...piece },
            captured: targetPiece,
            notation: moveNotation
        });
        
        moveCount++;
        updateMoveHistoryDisplay();
        
        // Kiểm tra chiếu
        const opponent = currentPlayer === 'white' ? 'black' : 'white';
        checkSquare = isKingInCheck(board, opponent);
        
        // Đổi lượt
        currentPlayer = opponent;
        updateStatusMessage();
        
        // Lưu trạng thái bàn cờ
        gameHistory.push(JSON.parse(JSON.stringify(board)));
    };
    
    // Kiểm tra vua có bị chiếu không
    const isKingInCheck = (boardState, player) => {
        // Tìm vua của người chơi
        let kingPos = null;
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = boardState[row][col];
                if (piece && piece.type === 'king' && piece.color === player) {
                    kingPos = { row, col };
                    break;
                }
            }
            if (kingPos) break;
        }
        
        if (!kingPos) return null;
        
        // Kiểm tra xem có quân nào của đối phương đang tấn công vua không
        const opponent = player === 'white' ? 'black' : 'white';
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = boardState[row][col];
                if (piece && piece.color === opponent) {
                    const moves = getRawMovesForPiece(row, col, piece, boardState);
                    
                    if (moves.some(move => 
                        move.row === kingPos.row && move.col === kingPos.col
                    )) {
                        return { row: isFlipped ? 7 - kingPos.row : kingPos.row, col: isFlipped ? 7 - kingPos.col : kingPos.col };
                    }
                }
            }
        }
        
        return null;
    };
    
    // Lấy nước đi thô cho một quân cờ (không kiểm tra tự chiếu)
    const getRawMovesForPiece = (row, col, piece, boardState) => {
        let moves = [];
        
        switch (piece.type) {
            case 'pawn':
                moves = getPawnMoves(row, col, piece);
                break;
            case 'rook':
                moves = getRookMoves(row, col, piece);
                break;
            case 'knight':
                moves = getKnightMoves(row, col, piece);
                break;
            case 'bishop':
                moves = getBishopMoves(row, col, piece);
                break;
            case 'queen':
                moves = getQueenMoves(row, col, piece);
                break;
            case 'king':
                moves = getKingMoves(row, col, piece);
                break;
        }
        
        return moves;
    };
    
    // Kiểm tra chiếu hết
    const checkForCheckmate = () => {
        // Tìm tất cả nước đi hợp lệ của người chơi hiện tại
        const validMoves = [];
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = board[row][col];
                if (piece && piece.color === currentPlayer) {
                    const moves = getPossibleMoves(
                        isFlipped ? 7 - row : row,
                        isFlipped ? 7 - col : col,
                        piece
                    );
                    
                    if (moves.length > 0) {
                        validMoves.push(...moves);
                    }
                }
            }
        }
        
        // Nếu không có nước đi nào hợp lệ
        if (validMoves.length === 0) {
            // Nếu vua đang bị chiếu -> chiếu hết
            if (checkSquare) {
                isCheckmate = true;
                gameActive = false;
                clearInterval(timerInterval);
                
                const winner = currentPlayer === 'white' ? 'ĐEN' : 'TRẮNG';
                showVictoryMessage(`${winner} CHIẾU HẾT và CHIẾN THẮNG!`);
            } 
            // Nếu vua không bị chiếu -> hòa do hết nước đi (stalemate)
            else {
                gameActive = false;
                clearInterval(timerInterval);
                showVictoryMessage('HÒA! Hết nước đi hợp lệ (stalemate)!');
            }
        }
    };
    
    // Tạo ký hiệu nước đi
    const getMoveNotation = (piece, fromRow, fromCol, toRow, toCol, captured, specialMove) => {
        const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
        const fromFile = files[fromCol];
        const fromRank = 8 - fromRow;
        const toFile = files[toCol];
        const toRank = 8 - toRow;
        
        let notation = '';
        
        // Ký hiệu quân cờ (trừ tốt)
        if (piece.type !== 'pawn') {
            const pieceSymbols = {
                king: 'K',
                queen: 'Q',
                rook: 'R',
                bishop: 'B',
                knight: 'N'
            };
            notation += pieceSymbols[piece.type];
        }
        
        // Thêm ký hiệu bắt quân
        if (captured) {
            if (piece.type === 'pawn') {
                notation += fromFile;
            }
            notation += 'x';
        }
        
        // Đích đến
        notation += `${toFile}${toRank}`;
        
        // Kiểm tra chiếu
        const opponent = piece.color === 'white' ? 'black' : 'white';
        if (isKingInCheck(board, opponent)) {
            notation += '+';
        }
        
        return notation;
    };
    
    // Hiển thị thông báo chiến thắng xịn sò
    const showVictoryMessage = (message) => {
        // Tạo overlay
        const overlay = document.createElement('div');
        overlay.style.position = 'fixed';
        overlay.style.top = '0';
        overlay.style.left = '0';
        overlay.style.width = '100%';
        overlay.style.height = '100%';
        overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
        overlay.style.display = 'flex';
        overlay.style.justifyContent = 'center';
        overlay.style.alignItems = 'center';
        overlay.style.zIndex = '1000';
        overlay.style.backdropFilter = 'blur(5px)';
        
        // Tạo modal
        const modal = document.createElement('div');
        modal.style.backgroundColor = 'rgba(30, 30, 50, 0.95)';
        modal.style.borderRadius = '20px';
        modal.style.padding = '40px';
        modal.style.textAlign = 'center';
        modal.style.boxShadow = '0 0 50px rgba(76, 201, 240, 0.5)';
        modal.style.border = '3px solid #4cc9f0';
        modal.style.maxWidth = '500px';
        modal.style.width = '90%';
        modal.style.animation = 'scaleIn 0.5s ease-out';
        
        // Thêm CSS animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes scaleIn {
                from { transform: scale(0.8); opacity: 0; }
                to { transform: scale(1); opacity: 1; }
            }
            @keyframes pulseGold {
                0%, 100% { text-shadow: 0 0 20px gold; }
                50% { text-shadow: 0 0 40px gold; }
            }
            @keyframes confettiRain {
                0% { transform: translateY(-100px) rotate(0deg); opacity: 1; }
                100% { transform: translateY(100vh) rotate(360deg); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
        
        // Thêm icon chiến thắng
        const icon = document.createElement('div');
        icon.innerHTML = '<i class="fas fa-trophy" style="font-size: 4rem; color: gold; margin-bottom: 20px;"></i>';
        modal.appendChild(icon);
        
        // Thêm tiêu đề
        const title = document.createElement('h2');
        title.textContent = '🎉 CHIẾN THẮNG! 🎉';
        title.style.color = 'gold';
        title.style.fontSize = '2.5rem';
        title.style.marginBottom = '20px';
        title.style.fontWeight = 'bold';
        title.style.animation = 'pulseGold 2s infinite';
        modal.appendChild(title);
        
        // Thêm thông báo
        const msg = document.createElement('p');
        msg.textContent = message;
        msg.style.color = '#fff';
        msg.style.fontSize = '1.5rem';
        msg.style.marginBottom = '30px';
        msg.style.lineHeight = '1.5';
        modal.appendChild(msg);
        
        // Thêm nút chơi lại
        const playAgainBtn = document.createElement('button');
        playAgainBtn.innerHTML = '<i class="fas fa-redo"></i> Chơi ván mới';
        playAgainBtn.style.backgroundColor = '#4cc9f0';
        playAgainBtn.style.color = 'white';
        playAgainBtn.style.border = 'none';
        playAgainBtn.style.padding = '15px 30px';
        playAgainBtn.style.fontSize = '1.2rem';
        playAgainBtn.style.borderRadius = '10px';
        playAgainBtn.style.cursor = 'pointer';
        playAgainBtn.style.fontWeight = 'bold';
        playAgainBtn.style.transition = 'all 0.3s ease';
        playAgainBtn.style.boxShadow = '0 5px 15px rgba(76, 201, 240, 0.4)';
        
        playAgainBtn.addEventListener('mouseover', () => {
            playAgainBtn.style.transform = 'translateY(-3px)';
            playAgainBtn.style.boxShadow = '0 8px 25px rgba(76, 201, 240, 0.6)';
        });
        
        playAgainBtn.addEventListener('mouseout', () => {
            playAgainBtn.style.transform = 'translateY(0)';
            playAgainBtn.style.boxShadow = '0 5px 15px rgba(76, 201, 240, 0.4)';
        });
        
        playAgainBtn.addEventListener('click', () => {
            document.body.removeChild(overlay);
            initializeBoard();
            renderBoard();
            gameActive = true;
            isCheckmate = false;
            currentPlayer = 'white';
            
            // Đặt lại thời gian
            const selectedTime = parseInt(document.querySelector('.time-btn.active').dataset.time);
            whiteTime = selectedTime * 60;
            blackTime = selectedTime * 60;
            
            startTimer();
            updateStatusMessage();
            updatePlayerInfo();
        });
        
        modal.appendChild(playAgainBtn);
        overlay.appendChild(modal);
        document.body.appendChild(overlay);
        
        // Thêm hiệu ứng confetti
        createConfetti();
    };
    
    // Tạo hiệu ứng confetti
    const createConfetti = () => {
        const colors = ['#4cc9f0', '#4361ee', '#7209b7', '#f72585', '#ffcc00', '#00ff88'];
        
        for (let i = 0; i < 150; i++) {
            setTimeout(() => {
                const confetti = document.createElement('div');
                confetti.style.position = 'fixed';
                confetti.style.width = '10px';
                confetti.style.height = '10px';
                confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
                confetti.style.borderRadius = '50%';
                confetti.style.left = Math.random() * 100 + 'vw';
                confetti.style.top = '-20px';
                confetti.style.zIndex = '999';
                confetti.style.animation = `confettiRain ${Math.random() * 3 + 2}s linear forwards`;
                
                document.body.appendChild(confetti);
                
                // Xóa confetti sau khi animation kết thúc
                setTimeout(() => {
                    if (confetti.parentNode) {
                        document.body.removeChild(confetti);
                    }
                }, 5000);
            }, i * 20);
        }
    };
    
    // Cập nhật thông tin người chơi
    const updatePlayerInfo = () => {
        const whitePlayer = document.getElementById('player-white');
        const blackPlayer = document.getElementById('player-black');
        
        whitePlayer.classList.toggle('active', currentPlayer === 'white');
        blackPlayer.classList.toggle('active', currentPlayer === 'black');
        
        // Cập nhật thời gian
        document.getElementById('white-time').textContent = formatTime(whiteTime);
        document.getElementById('black-time').textContent = formatTime(blackTime);
        
        // Đánh dấu thời gian thấp
        document.getElementById('white-time').classList.toggle('low-time', whiteTime <= 60);
        document.getElementById('black-time').classList.toggle('low-time', blackTime <= 60);
        
        // Cập nhật số nước đi
        document.getElementById('move-count').textContent = moveCount;
    };
    
    // Định dạng thời gian
    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };
    
    // Cập nhật thông báo trạng thái
    const updateStatusMessage = () => {
        const statusElement = document.querySelector('.status-message');
        let message = '';
        
        if (!gameActive || isCheckmate) {
            message = 'Ván cờ đã kết thúc';
        } else {
            if (checkSquare) {
                message = currentPlayer === 'white' ? 'TRẮNG bị CHIẾU!' : 'ĐEN bị CHIẾU!';
            } else {
                message = currentPlayer === 'white' ? 'Lượt của TRẮNG' : 'Lượt của ĐEN';
            }
            
            if (gameMode === 'pvai' && currentPlayer === 'black') {
                message = 'AI đang suy nghĩ...';
            } else if (gameMode === 'aivai') {
                message = 'AI vs AI đang diễn ra...';
            }
        }
        
        statusElement.textContent = message;
        
        // Thêm hiệu ứng cho thông báo chiếu
        if (checkSquare) {
            statusElement.style.color = '#ff6b6b';
            statusElement.style.textShadow = '0 0 10px rgba(255, 107, 107, 0.7)';
        } else {
            statusElement.style.color = '#4cc9f0';
            statusElement.style.textShadow = '0 2px 5px rgba(0, 0, 0, 0.3)';
        }
    };
    
    // Cập nhật lịch sử nước đi
    const updateMoveHistoryDisplay = () => {
        const movesList = document.getElementById('moves-list');
        
        if (moveHistory.length === 0) {
            movesList.innerHTML = '<div class="empty-moves">Chưa có nước đi nào</div>';
            return;
        }
        
        movesList.innerHTML = '';
        
        for (let i = 0; i < moveHistory.length; i += 2) {
            const moveRow = document.createElement('div');
            moveRow.classList.add('move-row');
            
            const moveNumber = document.createElement('div');
            moveNumber.classList.add('move-number');
            moveNumber.textContent = `${Math.floor(i/2) + 1}.`;
            moveRow.appendChild(moveNumber);
            
            // Nước đi trắng
            const whiteMove = document.createElement('div');
            whiteMove.classList.add('move-white');
            whiteMove.textContent = moveHistory[i].notation;
            whiteMove.addEventListener('click', () => replayToMove(i));
            moveRow.appendChild(whiteMove);
            
            // Nước đi đen (nếu có)
            if (i + 1 < moveHistory.length) {
                const blackMove = document.createElement('div');
                blackMove.classList.add('move-black');
                blackMove.textContent = moveHistory[i + 1].notation;
                blackMove.addEventListener('click', () => replayToMove(i + 1));
                moveRow.appendChild(blackMove);
            }
            
            movesList.appendChild(moveRow);
        }
        
        // Cuộn xuống dưới cùng
        movesList.scrollTop = movesList.scrollHeight;
    };
    
    // Cập nhật quân bị bắt
    const updateCapturedPieces = () => {
        const whiteCaptured = document.getElementById('white-captured');
        const blackCaptured = document.getElementById('black-captured');
        
        const pieceSymbols = {
            pawn: '♙',
            knight: '♘',
            bishop: '♗',
            rook: '♖',
            queen: '♕',
            king: '♔'
        };
        
        const blackPieceSymbols = {
            pawn: '♟',
            knight: '♞',
            bishop: '♝',
            rook: '♜',
            queen: '♛',
            king: '♚'
        };
        
        whiteCaptured.innerHTML = capturedPieces.white
            .map(piece => `<span class="captured-piece">${blackPieceSymbols[piece.type]}</span>`)
            .join('');
            
        blackCaptured.innerHTML = capturedPieces.black
            .map(piece => `<span class="captured-piece">${pieceSymbols[piece.type]}</span>`)
            .join('');
    };
    
    // Xem lại nước đi
    const replayToMove = (moveIndex) => {
        if (gameActive) return; // Chỉ cho phép replay khi game đang diễn ra
        
        // Tải lại bàn cờ từ lịch sử
        board = JSON.parse(JSON.stringify(gameHistory[moveIndex + 1]));
        renderBoard();
        
        // Cập nhật thông tin
        currentPlayer = moveIndex % 2 === 0 ? 'black' : 'white';
        updateStatusMessage();
        updatePlayerInfo();
    };
    
    // Nước đi của AI
    const makeAIMove = () => {
        if (!gameActive || isCheckmate || currentPlayer === 'white' && gameMode === 'pvai') return;
        
        // Tìm tất cả quân cờ của AI
        const aiPieces = [];
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = board[row][col];
                if (piece && piece.color === currentPlayer) {
                    aiPieces.push({ row, col, piece });
                }
            }
        }
        
        // Tìm tất cả nước đi có thể
        const allMoves = [];
        for (const aiPiece of aiPieces) {
            const moves = getPossibleMoves(
                isFlipped ? 7 - aiPiece.row : aiPiece.row, 
                isFlipped ? 7 - aiPiece.col : aiPiece.col, 
                aiPiece.piece
            );
            
            for (const move of moves) {
                allMoves.push({
                    from: { row: aiPiece.row, col: aiPiece.col },
                    to: { row: isFlipped ? 7 - move.row : move.row, col: isFlipped ? 7 - move.col : move.col },
                    isCapture: move.isCapture,
                    piece: aiPiece.piece
                });
            }
        }
        
        // Chọn nước đi dựa trên độ khó
        if (allMoves.length > 0) {
            let selectedMove;
            
            // Sắp xếp nước đi theo độ ưu tiên
            const prioritizedMoves = allMoves.sort((a, b) => {
                // Ưu tiên ăn quân
                if (a.isCapture && !b.isCapture) return -1;
                if (!a.isCapture && b.isCapture) return 1;
                
                // Ưu tiên ăn quân có giá trị cao
                if (a.isCapture && b.isCapture) {
                    const pieceValues = { pawn: 1, knight: 3, bishop: 3, rook: 5, queen: 9, king: 100 };
                    const targetA = board[a.to.row][a.to.col];
                    const targetB = board[b.to.row][b.to.col];
                    
                    if (targetA && targetB) {
                        return pieceValues[targetB.type] - pieceValues[targetA.type];
                    }
                }
                
                // Ưu tiên di chuyển đến trung tâm
                const centerScoreA = getCenterScore(a.to.row, a.to.col);
                const centerScoreB = getCenterScore(b.to.row, b.to.col);
                
                return centerScoreB - centerScoreA;
            });
            
            // Chọn nước đi tốt nhất tùy độ khó
            if (aiDifficulty === 'easy') {
                // Chọn ngẫu nhiên trong top 50%
                const topHalf = Math.max(1, Math.floor(prioritizedMoves.length / 2));
                selectedMove = prioritizedMoves[Math.floor(Math.random() * topHalf)];
            } else if (aiDifficulty === 'medium') {
                // Chọn ngẫu nhiên trong top 30%
                const topThird = Math.max(1, Math.floor(prioritizedMoves.length / 3));
                selectedMove = prioritizedMoves[Math.floor(Math.random() * topThird)];
            } else {
                // Hard: Chọn nước đi tốt nhất
                selectedMove = prioritizedMoves[0];
            }
            
            // Thực hiện nước đi
            setTimeout(() => {
                makeMove(
                    isFlipped ? 7 - selectedMove.from.row : selectedMove.from.row,
                    isFlipped ? 7 - selectedMove.from.col : selectedMove.from.col,
                    isFlipped ? 7 - selectedMove.to.row : selectedMove.to.row,
                    isFlipped ? 7 - selectedMove.to.col : selectedMove.to.col
                );
                renderBoard();
                
                // Kiểm tra chiếu hết
                checkForCheckmate();
                
                // Nếu là AI vs AI, tiếp tục nước đi tiếp theo
                if (gameActive && gameMode === 'aivai' && !isCheckmate) {
                    setTimeout(makeAIMove, 800);
                }
            }, 500);
        }
    };
    
    // Tính điểm trung tâm cho ô
    const getCenterScore = (row, col) => {
        // Ô càng gần trung tâm điểm càng cao
        const centerRow = 3.5;
        const centerCol = 3.5;
        const distance = Math.sqrt(Math.pow(row - centerRow, 2) + Math.pow(col - centerCol, 2));
        return Math.max(0, 7 - distance);
    };
    
    // Xử lý kéo thả
    let draggedPiece = null;
    
    const handleDragStart = (e) => {
        if (!gameActive || isCheckmate) {
            e.preventDefault();
            return;
        }
        
        // Nếu đang chơi với AI và không phải lượt người chơi
        if ((gameMode === 'pvai' && currentPlayer === 'black') || gameMode === 'aivai') {
            e.preventDefault();
            return;
        }
        
        const pieceElement = e.target;
        const row = parseInt(pieceElement.dataset.row);
        const col = parseInt(pieceElement.dataset.col);
        const piece = board[row][col];
        
        if (piece && piece.color === currentPlayer) {
            draggedPiece = {
                element: pieceElement,
                row,
                col,
                piece
            };
            
            pieceElement.classList.add('dragging');
            e.dataTransfer.setData('text/plain', ''); // Cần cho Firefox
            e.dataTransfer.effectAllowed = 'move';
            
            // Hiển thị các nước đi có thể
            selectedSquare = { row: isFlipped ? 7 - row : row, col: isFlipped ? 7 - col : col };
            possibleMoves = getPossibleMoves(selectedSquare.row, selectedSquare.col, piece);
            renderBoard();
        } else {
            e.preventDefault();
        }
    };
    
    const handleDragEnd = () => {
        if (draggedPiece) {
            draggedPiece.element.classList.remove('dragging');
            draggedPiece = null;
        }
        
        selectedSquare = null;
        possibleMoves = [];
        renderBoard();
    };
    
    const handleDragOver = (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    };
    
    const handleDrop = (e) => {
        e.preventDefault();
        
        if (!draggedPiece || !gameActive || isCheckmate) return;
        
        const square = e.target.classList.contains('square') ? e.target : e.target.closest('.square');
        if (!square) return;
        
        const toRow = parseInt(square.dataset.row);
        const toCol = parseInt(square.dataset.col);
        
        // Kiểm tra nước đi hợp lệ
        const isValidMove = possibleMoves.some(move => 
            move.row === toRow && move.col === toCol
        );
        
        if (isValidMove) {
            const moveInfo = possibleMoves.find(move => move.row === toRow && move.col === toCol);
            makeMove(
                isFlipped ? 7 - draggedPiece.row : draggedPiece.row,
                isFlipped ? 7 - draggedPiece.col : draggedPiece.col,
                toRow, toCol, 
                moveInfo.specialMove
            );
            renderBoard();
            
            // Kiểm tra chiếu hết
            checkForCheckmate();
            
            // Nếu là chế độ chơi với AI, để AI đi
            if (gameActive && gameMode !== 'pvp' && !isCheckmate) {
                setTimeout(makeAIMove, 500);
            }
        }
        
        handleDragEnd();
    };
    
    // Bộ đếm thời gian
    const startTimer = () => {
        if (timerInterval) clearInterval(timerInterval);
        
        timerInterval = setInterval(() => {
            if (currentPlayer === 'white') {
                whiteTime = Math.max(0, whiteTime - 1);
            } else {
                blackTime = Math.max(0, blackTime - 1);
            }
            
            updatePlayerInfo();
            
            // Hết thời gian
            if (whiteTime === 0 || blackTime === 0) {
                const winner = whiteTime === 0 ? 'ĐEN' : 'TRẮNG';
                showVictoryMessage(`${winner} thắng do đối thủ hết thời gian!`);
                gameActive = false;
                clearInterval(timerInterval);
            }
        }, 1000);
    };
    
    // Thiết lập sự kiện
    const setupEventListeners = () => {
        // Nút ván mới
        document.getElementById('new-game').addEventListener('click', () => {
            initializeBoard();
            renderBoard();
            gameActive = true;
            isCheckmate = false;
            currentPlayer = 'white';
            checkSquare = null;
            
            // Đặt lại thời gian
            const selectedTime = parseInt(document.querySelector('.time-btn.active').dataset.time);
            whiteTime = selectedTime * 60;
            blackTime = selectedTime * 60;
            
            startTimer();
            updateStatusMessage();
            updatePlayerInfo();
        });
        
        // Nút đi lại
        document.getElementById('undo-move').addEventListener('click', () => {
            if (gameHistory.length > 1 && !isCheckmate) {
                gameHistory.pop();
                moveHistory.pop();
                board = JSON.parse(JSON.stringify(gameHistory[gameHistory.length - 1]));
                currentPlayer = currentPlayer === 'white' ? 'black' : 'white';
                moveCount = Math.max(0, moveCount - 1);
                
                // Cập nhật quân bị bắt
                if (moveHistory.length > 0 && moveHistory[moveHistory.length - 1].captured) {
                    capturedPieces[currentPlayer === 'white' ? 'black' : 'white'].pop();
                }
                
                renderBoard();
                updateMoveHistoryDisplay();
                updateCapturedPieces();
                updateStatusMessage();
                
                // Kiểm tra lại chiếu
                const opponent = currentPlayer === 'white' ? 'black' : 'white';
                checkSquare = isKingInCheck(board, opponent);
            }
        });
        
        // Nút xoay bàn cờ
        document.getElementById('flip-board').addEventListener('click', () => {
            isFlipped = !isFlipped;
            selectedSquare = null;
            possibleMoves = [];
            renderBoard();
        });
        
        // Nút gợi ý
        document.getElementById('hint').addEventListener('click', () => {
            if (!gameActive || gameMode === 'aivai' || isCheckmate) return;
            
            // Tìm một nước đi tốt để gợi ý
            const playerPieces = [];
            for (let row = 0; row < 8; row++) {
                for (let col = 0; col < 8; col++) {
                    const piece = board[row][col];
                    if (piece && piece.color === currentPlayer) {
                        playerPieces.push({ row, col, piece });
                    }
                }
            }
            
            if (playerPieces.length > 0) {
                const randomPiece = playerPieces[Math.floor(Math.random() * playerPieces.length)];
                const moves = getPossibleMoves(
                    isFlipped ? 7 - randomPiece.row : randomPiece.row,
                    isFlipped ? 7 - randomPiece.col : randomPiece.col,
                    randomPiece.piece
                );
                
                if (moves.length > 0) {
                    const randomMove = moves[Math.floor(Math.random() * moves.length)];
                    
                    // Hiển thị gợi ý
                    selectedSquare = { 
                        row: isFlipped ? 7 - randomPiece.row : randomPiece.row, 
                        col: isFlipped ? 7 - randomPiece.col : randomPiece.col 
                    };
                    possibleMoves = [randomMove];
                    renderBoard();
                    
                    // Ẩn gợi ý sau 3 giây
                    setTimeout(() => {
                        selectedSquare = null;
                        possibleMoves = [];
                        renderBoard();
                    }, 3000);
                }
            }
        });
        
        // Chọn chế độ chơi
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                gameMode = btn.dataset.mode;
                
                // Hiển thị/ẩn độ khó AI
                const difficultySection = document.getElementById('difficulty-section');
                difficultySection.style.display = gameMode === 'pvp' ? 'none' : 'block';
                
                updateStatusMessage();
                
                // Nếu chuyển sang AI vs AI, bắt đầu ngay
                if (gameMode === 'aivai' && gameActive) {
                    setTimeout(makeAIMove, 1000);
                }
            });
        });
        
        // Chọn độ khó AI
        document.querySelectorAll('.diff-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                aiDifficulty = btn.dataset.difficulty;
            });
        });
        
        // Chọn thời gian
        document.querySelectorAll('.time-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.time-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const selectedTime = parseInt(btn.dataset.time);
                whiteTime = selectedTime * 60;
                blackTime = selectedTime * 60;
                updatePlayerInfo();
            });
        });
        
        // Hiệu ứng khi di chuột vào quân cờ
        document.addEventListener('mouseover', (e) => {
            if (e.target.classList.contains('piece') && !e.target.classList.contains('dragging')) {
                e.target.style.transform = 'scale(1.08)';
                e.target.style.transition = 'transform 0.2s ease';
            }
        });
        
        document.addEventListener('mouseout', (e) => {
            if (e.target.classList.contains('piece') && !e.target.classList.contains('dragging')) {
                e.target.style.transform = 'scale(1)';
            }
        });
    };
    
    // Khởi tạo game
    const initGame = () => {
        initializeBoard();
        renderBoard();
        setupEventListeners();
        startTimer();
        updateStatusMessage();
    };
    
    // Bắt đầu game
    initGame();
});