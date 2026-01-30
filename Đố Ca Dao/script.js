// Dữ liệu ca dao theo độ khó
const folkData = {
    easy: [
        {
            question: "Câu ca dao nào sau đây nói về công ơn cha mẹ?",
            answers: [
                "Công cha như núi Thái Sơn, Nghĩa mẹ như nước trong nguồn chảy ra",
                "Ăn quả nhớ kẻ trồng cây",
                "Lá lành đùm lá rách",
                "Uống nước nhớ nguồn"
            ],
            correct: 0,
            hint: "Câu ca dao này so sánh công ơn cha mẹ với những thứ vĩ đại của tự nhiên."
        },
        {
            question: "Câu 'Chim khôn kêu tiếng rảnh rang, Người khôn nói tiếng dịu dàng dễ nghe' khuyên ta điều gì?",
            answers: [
                "Nên nói năng nhẹ nhàng, lịch sự",
                "Nên học tiếng chim",
                "Nên nói to và rõ ràng",
                "Chim khôn thì hót hay"
            ],
            correct: 0,
            hint: "Câu này so sánh người khôn ngoan với chim khôn, cả hai đều tạo ra âm thanh dễ chịu."
        },
        {
            question: "Câu 'Lời nói chẳng mất tiền mua, Lựa lời mà nói cho vừa lòng nhau' khuyên chúng ta điều gì?",
            answers: [
                "Nên cẩn trọng trong lời nói",
                "Lời nói rất rẻ tiền",
                "Nên nói thật nhiều",
                "Không cần quan tâm đến lời nói"
            ],
            correct: 0,
            hint: "Câu này nhấn mạnh tầm quan trọng của việc giao tiếp khéo léo trong các mối quan hệ."
        },
        {
            question: "Câu 'Gần mực thì đen, gần đèn thì sáng' khuyên ta điều gì?",
            answers: [
                "Môi trường sống ảnh hưởng đến con người",
                "Nên tránh xa mực",
                "Nên ở gần đèn",
                "Mực làm bẩn, đèn làm sáng"
            ],
            correct: 0,
            hint: "Đây là câu tục ngữ dùng hình ảnh ẩn dụ để nói về ảnh hưởng của môi trường."
        },
        {
            question: "Câu 'Ăn quả nhớ kẻ trồng cây' dạy ta về đạo lý gì?",
            answers: [
                "Biết ơn người đã giúp đỡ mình",
                "Cách trồng cây ăn quả",
                "Quả ngon nhờ cây tốt",
                "Nhớ mua quả cho người trồng cây"
            ],
            correct: 0,
            hint: "Câu này dùng hình ảnh ẩn dụ để nói về lòng biết ơn."
        }
    ],
    medium: [
        {
            question: "Câu 'Bầu ơi thương lấy bí cùng, Tuy rằng khác giống nhưng chung một giàn' nói về điều gì?",
            answers: [
                "Tình đoàn kết, thương yêu nhau",
                "Cách trồng bầu và bí",
                "Bầu và bí là hai loại khác nhau",
                "Cây leo cần giàn để phát triển"
            ],
            correct: 0,
            hint: "Đây là câu ca dao dùng hình ảnh bầu và bí để nói về tình cảm giữa con người."
        },
        {
            question: "Câu 'Có công mài sắt, có ngày nên kim' khuyên ta điều gì?",
            answers: [
                "Kiên trì, nhẫn nại sẽ thành công",
                "Nghề rèn sắt rất vất vả",
                "Sắt có thể mài thành kim",
                "Cần có công cụ tốt để mài sắt"
            ],
            correct: 0,
            hint: "Câu này dùng hình ảnh cụ thể để nói về đức tính kiên trì."
        },
        {
            question: "Câu 'Đi một ngày đàng, học một sàng khôn' có ý nghĩa gì?",
            answers: [
                "Đi nhiều nơi sẽ học được nhiều điều hay",
                "Nên đi du lịch mỗi ngày",
                "Một ngày đi đường rất mệt",
                "Sàng dùng để đong khôn"
            ],
            correct: 0,
            hint: "Câu này khuyên nên đi đây đó để mở mang kiến thức, hiểu biết."
        },
        {
            question: "Câu 'Tốt gỗ hơn tốt nước sơn' có ý nghĩa gì?",
            answers: [
                "Phẩm chất bên trong quan trọng hơn vẻ bề ngoài",
                "Gỗ tốt thì không cần sơn",
                "Nước sơn làm hỏng gỗ tốt",
                "Gỗ và sơn đều quan trọng"
            ],
            correct: 0,
            hint: "Đây là câu tục ngữ dùng hình ảnh gỗ và nước sơn để nói về giá trị thực chất."
        },
        {
            question: "Câu 'Không thầy đố mày làm nên' nhấn mạnh điều gì?",
            answers: [
                "Vai trò quan trọng của người thầy",
                "Không có thầy thì không làm được gì",
                "Thầy giáo rất nghiêm khắc",
                "Học trò cần vâng lời thầy"
            ],
            correct: 0,
            hint: "Câu này đề cao công ơn dạy dỗ của những người thầy."
        }
    ],
    hard: [
        {
            question: "Câu 'Chuồn chuồn bay thấp thì mưa, Bay cao thì nắng, bay vừa thì râm' thuộc thể loại nào?",
            answers: [
                "Ca dao về kinh nghiệm dự báo thời tiết",
                "Thơ về côn trùng",
                "Đồng dao về chuồn chuồn",
                "Tục ngữ về thiên nhiên"
            ],
            correct: 0,
            hint: "Đây là câu ca dao đúc kết kinh nghiệm quan sát thiên nhiên của ông cha ta."
        },
        {
            question: "Câu 'Nhiễu điều phủ lấy giá gương, Người trong một nước phải thương nhau cùng' sử dụng biện pháp nghệ thuật gì?",
            answers: [
                "Ẩn dụ",
                "So sánh",
                "Nhân hóa",
                "Hoán dụ"
            ],
            correct: 0,
            hint: "Câu này dùng hình ảnh 'nhiễu điều phủ lấy giá gương' để nói về tình cảm giữa con người."
        },
        {
            question: "Câu 'Tháng giêng là tháng ăn chơi, Tháng hai cờ bạc, tháng ba rượu chè' thuộc chủ đề gì?",
            answers: [
                "Ca dao về thói hư tật xấu",
                "Ca dao về các tháng trong năm",
                "Ca dao về lễ hội",
                "Ca dao về nông nghiệp"
            ],
            correct: 0,
            hint: "Đây là câu ca dao phê phán những thói hư tật xấu trong xã hội."
        },
        {
            question: "Câu 'Trăng bao nhiêu tuổi trăng già, Núi bao nhiêu tuổi gọi là núi non' sử dụng biện pháp tu từ gì?",
            answers: [
                "Điệp ngữ",
                "So sánh",
                "Ẩn dụ",
                "Câu hỏi tu từ"
            ],
            correct: 3,
            hint: "Câu này sử dụng câu hỏi tu từ để thể hiện sự vĩnh cửu của thiên nhiên."
        },
        {
            question: "Câu 'Muốn sang thì bắc cầu Kiều, Muốn con hay chữ thì yêu lấy thầy' nói về điều gì?",
            answers: [
                "Sự trân trọng người dạy học",
                "Cách xây cầu Kiều",
                "Cách dạy con học chữ",
                "Tình yêu với thầy giáo"
            ],
            correct: 0,
            hint: "Câu này dùng hình ảnh ẩn dụ 'bắc cầu Kiều' để nói về việc cần trân trọng thầy cô."
        }
    ]
};

// Biến toàn cục
let currentDifficulty = 'easy';
let currentQuestionIndex = 0;
let score = 0;
let timer;
let timeLeft = 30;
let totalQuestions = 5; // Số câu hỏi mỗi vòng
let selectedAnswer = null;
let gameStarted = false;
let questions = [];

// DOM Elements
const welcomeScreen = document.getElementById('welcome-screen');
const gameScreen = document.getElementById('game-screen');
const resultScreen = document.getElementById('result-screen');
const startBtn = document.getElementById('start-btn');
const playAgainBtn = document.getElementById('play-again-btn');
const changeDifficultyBtn = document.getElementById('change-difficulty-btn');
const nextBtn = document.getElementById('next-btn');
const hintBtn = document.getElementById('hint-btn');
const hintModal = document.getElementById('hint-modal');
const closeModal = document.querySelector('.close-modal');
const hintText = document.getElementById('hint-text');
const currentQuestionEl = document.getElementById('current-question');
const scoreEl = document.getElementById('score');
const timerEl = document.getElementById('timer');
const progressEl = document.getElementById('progress');
const questionText = document.getElementById('question-text');
const answersContainer = document.querySelector('.answers-container');
const finalScoreEl = document.getElementById('final-score');
const correctAnswersEl = document.getElementById('correct-answers');
const timeSpentEl = document.getElementById('time-spent');
const performanceText = document.getElementById('performance-text');
const difficultyBtns = document.querySelectorAll('.difficulty-btn');
const aiRoundEl = document.getElementById('ai-round');
const confettiContainer = document.getElementById('confetti-container');

// Khởi tạo game
function initGame() {
    // Chọn độ khó mặc định
    selectDifficulty('easy');
    
    // Thêm sự kiện cho nút chọn độ khó
    difficultyBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const level = this.getAttribute('data-level');
            selectDifficulty(level);
        });
    });
    
    // Thêm sự kiện cho nút bắt đầu
    startBtn.addEventListener('click', startGame);
    
    // Thêm sự kiện cho nút chơi lại
    playAgainBtn.addEventListener('click', startGame);
    
    // Thêm sự kiện cho nút chọn độ khó khác
    changeDifficultyBtn.addEventListener('click', function() {
        resultScreen.classList.remove('active');
        welcomeScreen.classList.add('active');
    });
    
    // Thêm sự kiện cho nút tiếp theo
    nextBtn.addEventListener('click', nextQuestion);
    
    // Thêm sự kiện cho nút gợi ý
    hintBtn.addEventListener('click', showHint);
    
    // Thêm sự kiện đóng modal
    closeModal.addEventListener('click', function() {
        hintModal.classList.remove('active');
    });
    
    // Đóng modal khi click bên ngoài
    hintModal.addEventListener('click', function(e) {
        if (e.target === hintModal) {
            hintModal.classList.remove('active');
        }
    });
    
    // Hiển thị màn hình chào
    welcomeScreen.classList.add('active');
}

// Chọn độ khó
function selectDifficulty(level) {
    currentDifficulty = level;
    
    // Cập nhật giao diện nút được chọn
    difficultyBtns.forEach(btn => {
        if (btn.getAttribute('data-level') === level) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    // Hiển thị thông báo AI round ngẫu nhiên
    const showAIRound = Math.random() > 0.5;
    if (showAIRound) {
        aiRoundEl.style.display = 'flex';
    } else {
        aiRoundEl.style.display = 'none';
    }
}

// Bắt đầu game
function startGame() {
    // Reset các biến
    currentQuestionIndex = 0;
    score = 0;
    selectedAnswer = null;
    gameStarted = true;
    
    // Lấy câu hỏi theo độ khó
    questions = [...folkData[currentDifficulty]];
    
    // Xáo trộn câu hỏi
    shuffleArray(questions);
    
    // Chỉ lấy số câu hỏi quy định
    questions = questions.slice(0, totalQuestions);
    
    // Cập nhật giao diện
    welcomeScreen.classList.remove('active');
    resultScreen.classList.remove('active');
    gameScreen.classList.add('active');
    
    // Reset timer
    timeLeft = 30;
    updateTimer();
    
    // Hiển thị câu hỏi đầu tiên
    showQuestion();
    
    // Bắt đầu đếm ngược
    startTimer();
}

// Hiển thị câu hỏi
function showQuestion() {
    const currentQuestion = questions[currentQuestionIndex];
    
    // Cập nhật thông tin câu hỏi
    currentQuestionEl.textContent = `${currentQuestionIndex + 1}/${totalQuestions}`;
    questionText.textContent = currentQuestion.question;
    
    // Cập nhật thanh tiến độ
    progressEl.style.width = `${((currentQuestionIndex + 1) / totalQuestions) * 100}%`;
    
    // Xóa các đáp án cũ
    answersContainer.innerHTML = '';
    
    // Tạo các đáp án mới
    currentQuestion.answers.forEach((answer, index) => {
        const answerBtn = document.createElement('button');
        answerBtn.className = 'answer-btn';
        answerBtn.textContent = answer;
        answerBtn.dataset.index = index;
        
        answerBtn.addEventListener('click', function() {
            if (!selectedAnswer) {
                selectAnswer(index);
            }
        });
        
        answersContainer.appendChild(answerBtn);
    });
    
    // Reset nút tiếp theo
    nextBtn.disabled = true;
    selectedAnswer = null;
    
    // Reset timer
    timeLeft = 30;
    updateTimer();
}

// Chọn đáp án
function selectAnswer(index) {
    if (selectedAnswer !== null) return;
    
    selectedAnswer = index;
    const currentQuestion = questions[currentQuestionIndex];
    const answerButtons = document.querySelectorAll('.answer-btn');
    
    // Đánh dấu đáp án được chọn
    answerButtons[index].classList.add('selected');
    
    // Kiểm tra đáp án
    if (index === currentQuestion.correct) {
        // Đáp án đúng
        answerButtons[index].classList.add('correct');
        score += 10;
        scoreEl.textContent = score;
        
        // Hiệu ứng đúng
        answerButtons[index].style.animation = 'pulse 0.5s';
        
        // Tạo confetti
        createConfetti();
    } else {
        // Đáp án sai
        answerButtons[index].classList.add('wrong');
        
        // Hiển thị đáp án đúng
        answerButtons[currentQuestion.correct].classList.add('correct');
        
        // Hiệu ứng sai
        answerButtons[index].classList.add('shake');
    }
    
    // Vô hiệu hóa tất cả các nút đáp án
    answerButtons.forEach(btn => {
        btn.disabled = true;
    });
    
    // Kích hoạt nút tiếp theo
    nextBtn.disabled = false;
    
    // Dừng timer
    clearInterval(timer);
}

// Hiển thị gợi ý từ AI
function showHint() {
    const currentQuestion = questions[currentQuestionIndex];
    hintText.textContent = currentQuestion.hint;
    hintModal.classList.add('active');
}

// Câu hỏi tiếp theo
function nextQuestion() {
    currentQuestionIndex++;
    
    if (currentQuestionIndex < totalQuestions) {
        showQuestion();
        startTimer();
    } else {
        endGame();
    }
}

// Bắt đầu đếm ngược
function startTimer() {
    clearInterval(timer);
    timeLeft = 30;
    updateTimer();
    
    timer = setInterval(() => {
        timeLeft--;
        updateTimer();
        
        if (timeLeft <= 0) {
            clearInterval(timer);
            // Tự động chuyển sang câu tiếp theo nếu hết giờ
            if (currentQuestionIndex < totalQuestions - 1) {
                nextQuestion();
            } else {
                endGame();
            }
        }
    }, 1000);
}

// Cập nhật timer
function updateTimer() {
    timerEl.textContent = timeLeft;
    
    // Đổi màu timer khi sắp hết giờ
    if (timeLeft <= 10) {
        timerEl.style.color = 'var(--error-color)';
        timerEl.classList.add('pulse');
    } else {
        timerEl.style.color = 'var(--accent-color)';
        timerEl.classList.remove('pulse');
    }
}

// Kết thúc game
function endGame() {
    clearInterval(timer);
    gameStarted = false;
    
    // Cập nhật kết quả
    finalScoreEl.textContent = score;
    correctAnswersEl.textContent = `${score / 10}/${totalQuestions}`;
    timeSpentEl.textContent = (totalQuestions * 30 - timeLeft) + "s";
    
    // Đánh giá kết quả
    const percentage = (score / (totalQuestions * 10)) * 100;
    let performance = "";
    
    if (percentage >= 90) {
        performance = "Xuất sắc! Bạn thật am hiểu ca dao Việt Nam!";
        createConfetti();
    } else if (percentage >= 70) {
        performance = "Giỏi lắm! Kiến thức của bạn về ca dao rất tốt!";
    } else if (percentage >= 50) {
        performance = "Khá đấy! Bạn có hiểu biết về ca dao!";
    } else {
        performance = "Cố gắng hơn nhé! Hãy tìm hiểu thêm về ca dao Việt Nam!";
    }
    
    performanceText.textContent = performance;
    
    // Chuyển sang màn hình kết quả
    gameScreen.classList.remove('active');
    resultScreen.classList.add('active');
}

// Xáo trộn mảng
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// Tạo hiệu ứng confetti
function createConfetti() {
    const colors = ['#4a6fa5', '#166088', '#ff9a3c', '#4caf50', '#f44336'];
    
    for (let i = 0; i < 100; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + 'vw';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.width = Math.random() * 10 + 5 + 'px';
        confetti.style.height = confetti.style.width;
        confetti.style.animationDuration = Math.random() * 3 + 2 + 's';
        
        confettiContainer.appendChild(confetti);
        
        // Xóa confetti sau khi animation kết thúc
        setTimeout(() => {
            confetti.remove();
        }, 5000);
    }
}

// Khởi động game khi trang được tải
document.addEventListener('DOMContentLoaded', initGame);