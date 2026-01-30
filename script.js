document.addEventListener('DOMContentLoaded', function() {
    // Thêm sự kiện cho các nút "Chơi ngay"
    const playButtons = document.querySelectorAll('.play-btn');
    
    playButtons.forEach(button => {
        button.addEventListener('click', function() {
            const gameCard = this.closest('.game-card');
            const gameName = gameCard.getAttribute('data-game');
            launchGame(gameName);
        });
    });
    
    // Thêm hiệu ứng hover cho game card
    const gameCards = document.querySelectorAll('.game-card');
    
    gameCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
    
    // Hàm khởi chạy game
    function launchGame(gameName) {
        // Tạo thông báo loading
        const loadingMsg = document.createElement('div');
        loadingMsg.id = 'loading-message';
        loadingMsg.innerHTML = `
            <div class="loading-content">
                <div class="spinner"></div>
                <h3>Đang khởi động game...</h3>
                <p>Nếu game không tự động mở, hãy nhấn vào liên kết bên dưới</p>
                <a id="game-link" href="${gameName}/index.html" target="_blank">Mở game ${gameName}</a>
            </div>
        `;
        
        // Thêm CSS cho loading
        const style = document.createElement('style');
        style.textContent = `
            #loading-message {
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
            
            .loading-content {
                background: #1a1a2e;
                padding: 40px;
                border-radius: 15px;
                text-align: center;
                max-width: 500px;
                width: 90%;
                border: 2px solid #6a11cb;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
            }
            
            .spinner {
                border: 5px solid rgba(255, 255, 255, 0.1);
                border-top: 5px solid #6a11cb;
                border-radius: 50%;
                width: 60px;
                height: 60px;
                animation: spin 1s linear infinite;
                margin: 0 auto 20px;
            }
            
            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
            
            .loading-content h3 {
                margin-bottom: 15px;
                color: #fff;
            }
            
            .loading-content p {
                color: #aaa;
                margin-bottom: 20px;
            }
            
            #game-link {
                display: inline-block;
                background: linear-gradient(to right, #6a11cb 0%, #2575fc 100%);
                color: white;
                padding: 12px 25px;
                border-radius: 50px;
                text-decoration: none;
                font-weight: 600;
                transition: all 0.3s ease;
            }
            
            #game-link:hover {
                transform: scale(1.05);
                box-shadow: 0 5px 15px rgba(106, 17, 203, 0.4);
            }
        `;
        
        document.head.appendChild(style);
        document.body.appendChild(loadingMsg);
        
        // Mở game sau 1.5 giây
        setTimeout(() => {
            window.open(`${gameName}/index.html`, '_blank');
            
            // Ẩn thông báo loading sau 2 giây
            setTimeout(() => {
                document.body.removeChild(loadingMsg);
                document.head.removeChild(style);
            }, 2000);
        }, 1500);
    }
    
    // Hiệu ứng cho tiêu đề
    const title = document.querySelector('header h1');
    title.addEventListener('mouseenter', function() {
        this.style.transform = 'scale(1.05)';
        this.style.transition = 'transform 0.3s ease';
    });
    
    title.addEventListener('mouseleave', function() {
        this.style.transform = 'scale(1)';
    });
});