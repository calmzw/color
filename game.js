// 游戏配置
const CONFIG = {
    DIFFICULTIES: {
        easy: { colors: 4, codeLength: 4, name: '初级' },
        medium: { colors: 6, codeLength: 4, name: '中级' },
        hard: { colors: 8, codeLength: 5, name: '高级' },
        expert: { colors: 12, codeLength: 5, name: '专家' }
    },
    ALL_COLORS: [
        '#FF5252', '#FF4081', '#E040FB', '#7C4DFF', 
        '#536DFE', '#448AFF', '#40C4FF', '#18FFFF',
        '#64FFDA', '#69F0AE', '#B2FF59', '#EEFF41',
        '#FFFF00', '#FF9800', '#795548', '#9E9E9E'
    ],
    STORAGE_KEYS: {
        STATS: 'colorGuess_stats_v3',
        SETTINGS: 'colorGuess_settings_v3',
        VIEW_MODE: 'colorGuess_view_mode_v3'
    }
};

// 游戏状态
let gameState = {
    difficulty: 'medium',
    maxAttempts: 8,
    allowDuplicates: true,
    secretCode: [],
    currentSelection: [],
    attempts: 0,
    gameHistory: [],
    gameOver: false,
    selectedColor: null,
    startTime: null,
    timerInterval: null,
    elapsedTime: 0,
    soundEnabled: true,
    vibrationEnabled: false,
    theme: 'light',
    viewMode: 'auto', // 'auto', 'desktop', 'mobile'
    isMobile: false,
    stats: {
        totalGames: 0,
        totalWins: 0,
        totalAttempts: 0,
        bestScores: {}
    },
    currentPanel: 'game'
};

// DOM元素
const elements = {
    // 游戏控制
    colorOptions: document.querySelector('.color-options'),
    selectionSlots: document.querySelector('.selection-slots'),
    submitBtn: document.getElementById('submit-guess'),
    clearBtn: document.getElementById('clear-selection'),
    restartBtn: document.getElementById('restart-btn'),
    rulesBtn: document.getElementById('rules-btn'),
    
    // 显示区域
    historyContainer: document.querySelector('.history-container'),
    feedbackText: document.getElementById('feedback-text'),
    feedbackVisual: document.getElementById('feedback-visual'),
    attemptCount: document.getElementById('attempt-count'),
    maxAttemptsDisplay: document.getElementById('max-attempts-display'),
    selectedCount: document.getElementById('selected-count'),
    totalCount: document.getElementById('total-count'),
    historyCount: document.getElementById('history-count'),
    historyHint: document.getElementById('history-hint'),
    progressFill: document.getElementById('progress-fill'),
    progressText: document.getElementById('progress-text'),
    
    // 时间与难度
    timerDisplay: document.getElementById('timer-display'),
    difficultySelect: document.getElementById('difficulty'),
    maxAttemptsSelect: document.getElementById('max-attempts'),
    allowDuplicatesCheckbox: document.getElementById('allow-duplicates'),
    
    // 移动端设置
    mobileDifficulty: document.getElementById('mobile-difficulty'),
    mobileMaxAttempts: document.getElementById('mobile-attempts'),
    mobileDuplicates: document.getElementById('mobile-duplicates'),
    
    // 设置
    soundToggle: document.getElementById('sound-toggle'),
    vibrationToggle: document.getElementById('vibration-toggle'),
    themeToggle: document.getElementById('theme-toggle'),
    
    // 统计
    bestScore: document.getElementById('best-score'),
    totalGames: document.getElementById('total-games'),
    totalWins: document.getElementById('total-wins'),
    winRate: document.getElementById('win-rate'),
    avgAttempts: document.getElementById('avg-attempts'),
    
    // 模态框
    resultModal: document.getElementById('result-modal'),
    resultTitle: document.getElementById('result-title'),
    resultMessage: document.getElementById('result-message'),
    resultIcon: document.getElementById('result-icon'),
    resultTime: document.getElementById('result-time'),
    resultAttempts: document.getElementById('result-attempts'),
    resultDifficulty: document.getElementById('result-difficulty'),
    answerDisplay: document.getElementById('answer-display'),
    recordBadge: document.getElementById('record-badge'),
    playAgainBtn: document.getElementById('play-again'),
    shareResultBtn: document.getElementById('share-result'),
    
    rulesModal: document.getElementById('rules-modal'),
    closeRules: document.getElementById('close-rules'),
    
    statsModal: document.getElementById('stats-modal'),
    statsBtn: document.getElementById('stats-btn'),
    closeStats: document.getElementById('close-stats'),
    resetStatsBtn: document.getElementById('reset-stats'),
    statsTotalGames: document.getElementById('stats-total-games'),
    statsTotalWins: document.getElementById('stats-total-wins'),
    statsWinRate: document.getElementById('stats-win-rate'),
    statsAvgAttempts: document.getElementById('stats-avg-attempts'),
    bestEasy: document.getElementById('best-easy'),
    bestMedium: document.getElementById('best-medium'),
    bestHard: document.getElementById('best-hard'),
    bestExpert: document.getElementById('best-expert'),
    
    // 移动端元素
    mobileNav: document.querySelector('.mobile-nav'),
    mobileNavBtns: document.querySelectorAll('.mobile-nav-btn'),
    mobilePanels: document.querySelectorAll('.mobile-panel'),
    menuToggle: document.getElementById('menu-toggle'),
    viewDesktopBtn: document.getElementById('view-desktop'),
    deviceSwitchBanner: document.querySelector('.device-switch-banner'),
    closeSwitchBtn: document.querySelector('.close-switch'),
    touchHint: document.querySelector('.touch-hint'),
    dismissHintBtn: document.querySelector('.dismiss-hint'),
    
    // 其他
    particlesCanvas: document.getElementById('particles-canvas')
};

// 设备检测函数
function detectDevice() {
    const userAgent = navigator.userAgent;
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
    const isTablet = /iPad|Android(?!.*Mobile)|Tablet|Silk/i.test(userAgent);
    
    return {
        isMobile: isMobile && !isTablet,
        isTablet: isTablet,
        isDesktop: !isMobile && !isTablet
    };
}

// 应用视图模式
function applyViewMode() {
    const device = detectDevice();
    const viewMode = gameState.viewMode;
    
    let finalMode = viewMode;
    if (viewMode === 'auto') {
        finalMode = device.isMobile ? 'mobile' : 'desktop';
    }
    
    // 移除现有模式类
    document.body.classList.remove('desktop-mode', 'mobile-mode');
    
    // 添加新模式类
    document.body.classList.add(`${finalMode}-mode`);
    
    // 更新游戏状态
    gameState.isMobile = finalMode === 'mobile';
    
    // 显示/隐藏设备切换提示
    if (viewMode === 'auto' && device.isMobile) {
        elements.deviceSwitchBanner.style.display = 'block';
    } else {
        elements.deviceSwitchBanner.style.display = 'none';
    }
    
    // 初始化移动端面板
    if (gameState.isMobile) {
        switchPanel('game');
    }
}

// 切换面板
function switchPanel(panelName) {
    // 更新导航按钮状态
    elements.mobileNavBtns.forEach(btn => {
        if (btn.dataset.action === panelName) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    // 更新面板显示
    elements.mobilePanels.forEach(panel => {
        if (panel.dataset.panel === panelName) {
            panel.classList.add('active');
        } else {
            panel.classList.remove('active');
        }
    });
    
    gameState.currentPanel = panelName;
}

// 初始化游戏
function initGame() {
    stopTimer();
    
    const difficulty = gameState.difficulty;
    const diffConfig = CONFIG.DIFFICULTIES[difficulty];
    const availableColors = CONFIG.ALL_COLORS.slice(0, diffConfig.colors);
    
    gameState = {
        ...gameState,
        secretCode: generateSecretCode(availableColors, diffConfig.codeLength, gameState.allowDuplicates),
        currentSelection: Array(diffConfig.codeLength).fill(null),
        attempts: 0,
        gameHistory: [],
        gameOver: false,
        selectedColor: null,
        startTime: null,
        timerInterval: null,
        elapsedTime: 0
    };
    
    updateUI();
    renderColorOptions(availableColors);
    renderColorSlots(diffConfig.codeLength);
    clearHistory();
    hideResultModal();
    hideRulesModal();
    hideStatsModal();
    startTimer();
    
    // 更新进度
    updateProgress();
    
    // 更新尝试次数显示
    elements.maxAttemptsDisplay.textContent = gameState.maxAttempts;
    
    // 显示触摸提示（仅移动端第一次游戏）
    if (gameState.isMobile && localStorage.getItem('touchHintShown') !== 'true') {
        setTimeout(() => {
            elements.touchHint.style.display = 'flex';
        }, 1000);
    }
}

// 生成密码
function generateSecretCode(availableColors, codeLength, allowDuplicates) {
    const code = [];
    
    if (allowDuplicates) {
        for (let i = 0; i < codeLength; i++) {
            const randomIndex = Math.floor(Math.random() * availableColors.length);
            code.push(availableColors[randomIndex]);
        }
    } else {
        const shuffledColors = [...availableColors].sort(() => Math.random() - 0.5);
        for (let i = 0; i < codeLength; i++) {
            code.push(shuffledColors[i]);
        }
    }
    
    return code;
}

// 渲染颜色选项（优化移动端交互）
function renderColorOptions(availableColors) {
    elements.colorOptions.innerHTML = '';
    
    availableColors.forEach((color, index) => {
        const colorOption = document.createElement('div');
        colorOption.className = 'color-option';
        colorOption.style.backgroundColor = color;
        colorOption.dataset.color = color;
        colorOption.dataset.index = index;
        colorOption.setAttribute('aria-label', `颜色选项 ${index + 1}`);
        
        // 点击事件
        colorOption.addEventListener('click', (e) => {
            e.stopPropagation();
            selectColor(color);
            playSound('click');
            triggerVibration(50);
            
            // 移动端点击效果
            if (gameState.isMobile) {
                colorOption.classList.add('mobile-tap');
                setTimeout(() => {
                    colorOption.classList.remove('mobile-tap');
                }, 300);
            }
        });
        
        // 触摸事件（移动端优化）
        colorOption.addEventListener('touchstart', (e) => {
            e.preventDefault();
            colorOption.style.transform = 'scale(0.95)';
        }, { passive: false });
        
        colorOption.addEventListener('touchend', (e) => {
            e.preventDefault();
            colorOption.style.transform = '';
        }, { passive: false });
        
        // 拖放事件（桌面端）
        if (!gameState.isMobile) {
            colorOption.draggable = true;
            
            colorOption.addEventListener('dragstart', (e) => {
                startDrag(color, colorOption, e);
            });
            
            colorOption.addEventListener('dragend', endDrag);
        }
        
        elements.colorOptions.appendChild(colorOption);
    });
}

// 渲染颜色槽位
function renderColorSlots(codeLength) {
    elements.selectionSlots.innerHTML = '';
    elements.totalCount.textContent = codeLength;
    
    for (let i = 0; i < codeLength; i++) {
        const slot = document.createElement('div');
        slot.className = 'color-slot';
        slot.dataset.index = i;
        slot.dataset.color = '';
        slot.setAttribute('aria-label', `颜色槽位 ${i + 1}`);
        
        // 点击事件
        slot.addEventListener('click', () => {
            if (gameState.selectedColor) {
                placeColor(i, gameState.selectedColor);
            } else {
                showFeedback('请先选择一个颜色', 'warning');
            }
        });
        
        // 触摸事件（移动端优化）
        slot.addEventListener('touchstart', (e) => {
            if (!gameState.selectedColor) return;
            e.preventDefault();
            slot.style.transform = 'scale(0.95)';
        }, { passive: false });
        
        slot.addEventListener('touchend', (e) => {
            if (!gameState.selectedColor) return;
            e.preventDefault();
            slot.style.transform = '';
            placeColor(i, gameState.selectedColor);
        }, { passive: false });
        
        // 拖放事件（桌面端）
        if (!gameState.isMobile) {
            slot.addEventListener('dragover', (e) => {
                e.preventDefault();
                slot.classList.add('drop-over');
            });
            
            slot.addEventListener('dragleave', () => {
                slot.classList.remove('drop-over');
            });
            
            slot.addEventListener('drop', (e) => {
                e.preventDefault();
                slot.classList.remove('drop-over');
                
                if (gameState.dragState && gameState.dragState.isDragging && gameState.dragState.dragColor) {
                    placeColor(i, gameState.dragState.dragColor);
                    playSound('drop');
                    triggerVibration(30);
                }
            });
        }
        
        elements.selectionSlots.appendChild(slot);
    }
}

// 拖放功能（仅桌面端）
let dragState = {
    isDragging: false,
    dragColor: null,
    dragElement: null
};

function startDrag(color, element, event) {
    if (gameState.isMobile) return;
    
    dragState = {
        isDragging: true,
        dragColor: color,
        dragElement: element
    };
    
    element.classList.add('dragging');
    
    if (event.dataTransfer) {
        event.dataTransfer.setData('text/plain', color);
        event.dataTransfer.effectAllowed = 'copy';
    }
}

function endDrag() {
    if (gameState.isMobile) return;
    
    if (dragState.dragElement) {
        dragState.dragElement.classList.remove('dragging');
    }
    
    dragState = {
        isDragging: false,
        dragColor: null,
        dragElement: null
    };
    
    document.querySelectorAll('.color-slot.drop-over').forEach(slot => {
        slot.classList.remove('drop-over');
    });
}

// 选择颜色
function selectColor(color) {
    if (gameState.gameOver) return;
    
    gameState.selectedColor = color;
    
    // 高亮选中的颜色
    document.querySelectorAll('.color-option').forEach(option => {
        option.classList.remove('selected');
        if (option.dataset.color === color) {
            option.classList.add('selected');
        }
    });
    
    showFeedback(`已选择颜色，点击空槽位放置${gameState.isMobile ? '' : '或拖放到槽位'}`);
}

// 放置颜色
function placeColor(slotIndex, color = gameState.selectedColor) {
    if (!color || gameState.gameOver) return;
    
    const diffConfig = CONFIG.DIFFICULTIES[gameState.difficulty];
    
    gameState.currentSelection[slotIndex] = color;
    
    const slot = elements.selectionSlots.children[slotIndex];
    slot.style.backgroundColor = color;
    slot.classList.add('filled');
    slot.dataset.color = color;
    
    slot.style.animation = 'colorFill 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    
    setTimeout(() => {
        slot.style.animation = '';
        updateSelectionCount();
        checkSubmitButton();
        playSound('place');
        triggerVibration(30);
    }, 400);
}

// 更新选择计数
function updateSelectionCount() {
    const diffConfig = CONFIG.DIFFICULTIES[gameState.difficulty];
    const filledSlots = gameState.currentSelection.filter(c => c !== null).length;
    elements.selectedCount.textContent = filledSlots;
    
    if (filledSlots === diffConfig.codeLength) {
        showFeedback(`已选择${diffConfig.codeLength}种颜色，可以提交猜测了`, 'success');
    }
}

// 检查提交按钮
function checkSubmitButton() {
    const diffConfig = CONFIG.DIFFICULTIES[gameState.difficulty];
    const isComplete = gameState.currentSelection.slice(0, diffConfig.codeLength)
        .every(color => color !== null);
    
    elements.submitBtn.disabled = !isComplete || gameState.gameOver;
    
    if (isComplete && !gameState.gameOver) {
        elements.submitBtn.style.opacity = '1';
        elements.submitBtn.style.transform = 'scale(1.05)';
        setTimeout(() => {
            elements.submitBtn.style.transform = 'scale(1)';
        }, 200);
    }
}

// 提交猜测
function submitGuess() {
    if (gameState.gameOver) return;
    
    const diffConfig = CONFIG.DIFFICULTIES[gameState.difficulty];
    
    if (gameState.currentSelection.slice(0, diffConfig.codeLength)
        .some(color => color === null)) {
        showFeedback('请选择所有颜色', 'error');
        elements.submitBtn.style.animation = 'incorrect 0.5s';
        setTimeout(() => elements.submitBtn.style.animation = '', 500);
        playSound('incorrect');
        triggerVibration(200);
        return;
    }
    
    const guess = gameState.currentSelection.slice(0, diffConfig.codeLength);
    const feedback = calculateFeedback(guess, gameState.secretCode);
    
    gameState.gameHistory.push({ 
        guess: [...guess], 
        feedback: feedback,
        attempt: gameState.attempts + 1
    });
    
    gameState.attempts++;
    
    updateUI();
    addHistoryItem(guess, feedback);
    updateProgress();
    
    if (feedback.black === diffConfig.codeLength) {
        playWinSound();
        triggerVibration([100, 50, 100, 50, 200]);
        endGame(true);
        createParticleEffect(true);
    } else if (gameState.attempts >= gameState.maxAttempts) {
        playSound('lose');
        triggerVibration(500);
        endGame(false);
    } else {
        if (feedback.black > 0) {
            playSound('correct');
            triggerVibration(100);
        } else if (feedback.white > 0) {
            playSound('click');
            triggerVibration(50);
        } else {
            playSound('incorrect');
            triggerVibration(200);
        }
        
        gameState.currentSelection = Array(diffConfig.codeLength).fill(null);
        gameState.selectedColor = null;
        
        document.querySelectorAll('.color-slot').forEach(slot => {
            slot.style.backgroundColor = '';
            slot.classList.remove('filled');
            slot.dataset.color = '';
        });
        
        document.querySelectorAll('.color-option').forEach(option => {
            option.classList.remove('selected');
        });
        
        updateSelectionCount();
        checkSubmitButton();
    }
}

// 计算反馈
function calculateFeedback(guess, secret) {
    let black = 0, white = 0;
    const guessCopy = [...guess];
    const secretCopy = [...secret];
    
    for (let i = 0; i < guess.length; i++) {
        if (guessCopy[i] === secretCopy[i]) {
            black++;
            guessCopy[i] = secretCopy[i] = null;
        }
    }
    
    for (let i = 0; i < guess.length; i++) {
        if (guessCopy[i] !== null) {
            const foundIndex = secretCopy.indexOf(guessCopy[i]);
            if (foundIndex !== -1) {
                white++;
                secretCopy[foundIndex] = null;
            }
        }
    }
    
    return { black, white };
}

// 添加历史记录项
function addHistoryItem(guess, feedback) {
    elements.historyHint.style.display = 'none';
    
    const historyItem = document.createElement('div');
    historyItem.className = 'history-item';
    historyItem.style.animation = 'fadeIn 0.5s ease-out';
    
    const attemptNum = document.createElement('div');
    attemptNum.className = 'attempt-num';
    attemptNum.textContent = `#${gameState.attempts}`;
    attemptNum.style.cssText = `
        font-weight: bold;
        color: var(--text-secondary);
        margin-right: 15px;
        font-family: 'Courier New', monospace;
        min-width: 30px;
    `;
    
    const colorsDiv = document.createElement('div');
    colorsDiv.className = 'guess-colors';
    
    guess.forEach((color, index) => {
        const colorDiv = document.createElement('div');
        colorDiv.className = 'guess-color';
        colorDiv.style.backgroundColor = color;
        colorDiv.style.animation = `fadeIn 0.3s ease-out ${index * 0.1}s`;
        colorsDiv.appendChild(colorDiv);
    });
    
    const feedbackDiv = document.createElement('div');
    feedbackDiv.className = 'feedback-dots';
    
    for (let i = 0; i < feedback.black; i++) {
        const dot = document.createElement('div');
        dot.className = 'feedback-dot black';
        dot.style.animation = `correct 0.5s ease ${i * 0.1}s`;
        feedbackDiv.appendChild(dot);
    }
    
    for (let i = 0; i < feedback.white; i++) {
        const dot = document.createElement('div');
        dot.className = 'feedback-dot white';
        dot.style.animation = `fadeIn 0.5s ease-out ${(feedback.black + i) * 0.1}s`;
        feedbackDiv.appendChild(dot);
    }
    
    historyItem.appendChild(attemptNum);
    historyItem.appendChild(colorsDiv);
    historyItem.appendChild(feedbackDiv);
    
    elements.historyContainer.prepend(historyItem);
    elements.historyCount.textContent = gameState.attempts;
    
    setTimeout(() => {
        elements.historyContainer.scrollTop = 0;
    }, 100);
}

// 更新UI
function updateUI() {
    elements.attemptCount.textContent = gameState.attempts;
    
    const diffConfig = CONFIG.DIFFICULTIES[gameState.difficulty];
    
    if (gameState.attempts === 0) {
        showFeedback(`请选择${diffConfig.codeLength}种颜色开始猜测`);
        elements.feedbackVisual.innerHTML = '';
    } else {
        const lastGuess = gameState.gameHistory[gameState.gameHistory.length - 1];
        showFeedback(`第${gameState.attempts}次猜测：${lastGuess.feedback.black}个位置正确，${lastGuess.feedback.white}个颜色正确`);
        updateFeedbackVisual(lastGuess.feedback);
    }
    
    updateBestScoreDisplay();
}

// 更新反馈可视化
function updateFeedbackVisual(feedback) {
    elements.feedbackVisual.innerHTML = '';
    
    const feedbackText = document.createElement('div');
    feedbackText.style.cssText = `
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        font-size: 1.2rem;
        font-weight: 600;
        color: var(--text-color);
    `;
    
    for (let i = 0; i < feedback.black; i++) {
        const dot = document.createElement('span');
        dot.className = 'feedback-dot black';
        dot.style.margin = '0 5px';
        feedbackText.appendChild(dot);
    }
    
    for (let i = 0; i < feedback.white; i++) {
        const dot = document.createElement('span');
        dot.className = 'feedback-dot white';
        dot.style.margin = '0 5px';
        feedbackText.appendChild(dot);
    }
    
    if (feedback.black === 0 && feedback.white === 0) {
        feedbackText.innerHTML = '<span style="color: var(--danger-color);">❌ 没有匹配的颜色</span>';
    }
    
    elements.feedbackVisual.appendChild(feedbackText);
}

// 更新进度条
function updateProgress() {
    const progress = (gameState.attempts / gameState.maxAttempts) * 100;
    
    elements.progressFill.style.width = `${progress}%`;
    elements.progressText.textContent = `${Math.min(100, Math.round(progress))}%`;
    
    if (progress > 80) {
        elements.progressFill.style.background = 'linear-gradient(90deg, #ef4444, #f97316)';
    } else if (progress > 50) {
        elements.progressFill.style.background = 'linear-gradient(90deg, #f59e0b, #eab308)';
    } else {
        elements.progressFill.style.background = 'linear-gradient(90deg, var(--success-color), var(--primary-color))';
    }
}

// 显示反馈
function showFeedback(message, type = 'info') {
    elements.feedbackText.textContent = message;
    
    switch(type) {
        case 'error':
            elements.feedbackText.style.color = 'var(--danger-color)';
            break;
        case 'success':
            elements.feedbackText.style.color = 'var(--success-color)';
            break;
        case 'warning':
            elements.feedbackText.style.color = 'var(--warning-color)';
            break;
        default:
            elements.feedbackText.style.color = 'var(--text-color)';
    }
}

// 清空选择
function clearSelection() {
    if (gameState.gameOver) return;
    
    const diffConfig = CONFIG.DIFFICULTIES[gameState.difficulty];
    gameState.currentSelection = Array(diffConfig.codeLength).fill(null);
    gameState.selectedColor = null;
    
    document.querySelectorAll('.color-slot').forEach(slot => {
        slot.style.backgroundColor = '';
        slot.classList.remove('filled');
        slot.dataset.color = '';
    });
    
    document.querySelectorAll('.color-option').forEach(option => {
        option.classList.remove('selected');
    });
    
    updateSelectionCount();
    checkSubmitButton();
    
    showFeedback('选择已清空，请重新选择');
    playSound('click');
    triggerVibration(50);
}

// 清空历史
function clearHistory() {
    elements.historyContainer.innerHTML = '';
    elements.historyHint.style.display = 'flex';
    elements.historyCount.textContent = '0';
}

// 计时器函数
function startTimer() {
    gameState.startTime = Date.now();
    gameState.timerInterval = setInterval(updateTimer, 1000);
}

function stopTimer() {
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
        gameState.timerInterval = null;
    }
}

function updateTimer() {
    if (gameState.gameOver || !gameState.startTime) return;
    
    const currentTime = Date.now();
    gameState.elapsedTime = Math.floor((currentTime - gameState.startTime) / 1000);
    
    const minutes = Math.floor(gameState.elapsedTime / 60).toString().padStart(2, '0');
    const seconds = (gameState.elapsedTime % 60).toString().padStart(2, '0');
    
    elements.timerDisplay.textContent = `${minutes}:${seconds}`;
    
    if (gameState.elapsedTime % 60 === 0 && gameState.elapsedTime > 0) {
        elements.timerDisplay.style.animation = 'pulse 1s';
        setTimeout(() => {
            elements.timerDisplay.style.animation = '';
        }, 1000);
    }
}

// 结束游戏
function endGame(isWin) {
    gameState.gameOver = true;
    stopTimer();
    
    updateStats(isWin);
    
    elements.resultIcon.innerHTML = isWin ? 
        '<i class="fas fa-trophy"></i>' : 
        '<i class="fas fa-times-circle"></i>';
    elements.resultIcon.style.color = isWin ? 'var(--success-color)' : 'var(--danger-color)';
    
    elements.resultTitle.textContent = isWin ? '🎉 恭喜你赢了！' : '😢 游戏结束';
    
    const diffConfig = CONFIG.DIFFICULTIES[gameState.difficulty];
    const timeStr = elements.timerDisplay.textContent;
    
    elements.resultMessage.textContent = isWin 
        ? `你在 ${timeStr} 内，用了 ${gameState.attempts}/${gameState.maxAttempts} 次猜对了密码！`
        : `你已经用了 ${gameState.maxAttempts} 次机会，没有猜出密码。`;
    
    elements.resultTime.textContent = timeStr;
    elements.resultAttempts.textContent = `${gameState.attempts}/${gameState.maxAttempts}`;
    elements.resultDifficulty.textContent = diffConfig.name;
    
    elements.answerDisplay.innerHTML = '';
    gameState.secretCode.forEach((color, index) => {
        const colorDiv = document.createElement('div');
        colorDiv.style.cssText = `
            width: 45px; height: 45px; border-radius: 50%;
            background: ${color}; display: inline-block;
            margin: 0 6px; animation: fadeIn 0.3s ease-out ${index * 0.1}s;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        `;
        elements.answerDisplay.appendChild(colorDiv);
    });
    
    const brokeRecord = checkIfRecordBroken(isWin);
    elements.recordBadge.style.display = brokeRecord ? 'flex' : 'none';
    
    showResultModal();
}

// 更新统计
function updateStats(isWin) {
    gameState.stats.totalGames++;
    
    if (isWin) {
        gameState.stats.totalWins++;
        gameState.stats.totalAttempts += gameState.attempts;
        
        const diffConfig = CONFIG.DIFFICULTIES[gameState.difficulty];
        const currentBest = gameState.stats.bestScores[gameState.difficulty];
        
        if (!currentBest || gameState.attempts < currentBest.attempts) {
            gameState.stats.bestScores[gameState.difficulty] = {
                attempts: gameState.attempts,
                time: gameState.elapsedTime,
                date: new Date().toISOString()
            };
            saveStatsToStorage();
        }
    }
    
    saveStatsToStorage();
    updateStatsDisplay();
}

// 检查是否打破记录
function checkIfRecordBroken(isWin) {
    if (!isWin) return false;
    
    const diffConfig = CONFIG.DIFFICULTIES[gameState.difficulty];
    const currentBest = gameState.stats.bestScores[gameState.difficulty];
    
    return !currentBest || gameState.attempts < currentBest.attempts;
}

// 更新统计显示
function updateStatsDisplay() {
    const stats = gameState.stats;
    
    elements.totalGames.textContent = stats.totalGames;
    elements.totalWins.textContent = stats.totalWins;
    
    const winRate = stats.totalGames > 0 ? 
        Math.round((stats.totalWins / stats.totalGames) * 100) : 0;
    elements.winRate.textContent = `${winRate}%`;
    
    const avgAttempts = stats.totalWins > 0 ? 
        (stats.totalAttempts / stats.totalWins).toFixed(1) : '--';
    elements.avgAttempts.textContent = avgAttempts;
    
    elements.statsTotalGames.textContent = stats.totalGames;
    elements.statsTotalWins.textContent = stats.totalWins;
    elements.statsWinRate.textContent = `${winRate}%`;
    elements.statsAvgAttempts.textContent = avgAttempts;
    
    updateBestScoreDisplay();
}

// 更新最佳成绩显示
function updateBestScoreDisplay() {
    const bestScores = gameState.stats.bestScores;
    
    let overallBest = '--';
    let bestDifficulty = null;
    
    Object.keys(CONFIG.DIFFICULTIES).forEach(difficulty => {
        if (bestScores[difficulty]) {
            if (!bestDifficulty || bestScores[difficulty].attempts < bestScores[bestDifficulty].attempts) {
                bestDifficulty = difficulty;
                overallBest = bestScores[difficulty].attempts;
            }
        }
    });
    
    elements.bestScore.textContent = overallBest;
    
    elements.bestEasy.textContent = bestScores.easy ? bestScores.easy.attempts : '--';
    elements.bestMedium.textContent = bestScores.medium ? bestScores.medium.attempts : '--';
    elements.bestHard.textContent = bestScores.hard ? bestScores.hard.attempts : '--';
    elements.bestExpert.textContent = bestScores.expert ? bestScores.expert.attempts : '--';
}

// 保存统计到localStorage
function saveStatsToStorage() {
    try {
        localStorage.setItem(CONFIG.STORAGE_KEYS.STATS, JSON.stringify(gameState.stats));
        localStorage.setItem(CONFIG.STORAGE_KEYS.SETTINGS, JSON.stringify({
            soundEnabled: gameState.soundEnabled,
            vibrationEnabled: gameState.vibrationEnabled,
            theme: gameState.theme,
            difficulty: gameState.difficulty,
            maxAttempts: gameState.maxAttempts,
            allowDuplicates: gameState.allowDuplicates
        }));
        localStorage.setItem(CONFIG.STORAGE_KEYS.VIEW_MODE, gameState.viewMode);
    } catch (e) {
        console.error('保存数据失败:', e);
    }
}

// 从localStorage加载统计
function loadStatsFromStorage() {
    try {
        const savedStats = localStorage.getItem(CONFIG.STORAGE_KEYS.STATS);
        if (savedStats) {
            gameState.stats = JSON.parse(savedStats);
        }
        
        const savedSettings = localStorage.getItem(CONFIG.STORAGE_KEYS.SETTINGS);
        if (savedSettings) {
            const settings = JSON.parse(savedSettings);
            gameState.soundEnabled = settings.soundEnabled !== undefined ? settings.soundEnabled : true;
            gameState.vibrationEnabled = settings.vibrationEnabled !== undefined ? settings.vibrationEnabled : false;
            gameState.theme = settings.theme || 'light';
            gameState.difficulty = settings.difficulty || 'medium';
            gameState.maxAttempts = settings.maxAttempts || 8;
            gameState.allowDuplicates = settings.allowDuplicates !== undefined ? settings.allowDuplicates : true;
        }
        
        const savedViewMode = localStorage.getItem(CONFIG.STORAGE_KEYS.VIEW_MODE);
        if (savedViewMode) {
            gameState.viewMode = savedViewMode;
        }
    } catch (e) {
        console.error('加载数据失败:', e);
    }
}

// 重置统计
function resetStats() {
    if (confirm('确定要重置所有游戏统计吗？此操作不可撤销。')) {
        gameState.stats = {
            totalGames: 0,
            totalWins: 0,
            totalAttempts: 0,
            bestScores: {}
        };
        
        saveStatsToStorage();
        updateStatsDisplay();
        showFeedback('统计已重置', 'success');
    }
}

// 音效系统
const soundEffects = {
    click: { frequency: 500, type: 'sine', duration: 0.1 },
    correct: { frequency: 800, type: 'sine', duration: 0.2 },
    incorrect: { frequency: 300, type: 'sine', duration: 0.2 },
    win: { frequency: [1000, 1200, 1500], type: 'triangle', duration: 1.5 },
    lose: { frequency: [200, 150, 100], type: 'sawtooth', duration: 1 },
    place: { frequency: 600, type: 'sine', duration: 0.15 },
    drop: { frequency: 700, type: 'sine', duration: 0.1 }
};

function playSound(soundName) {
    if (!gameState.soundEnabled || !soundEffects[soundName]) return;
    
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const sound = soundEffects[soundName];
        
        if (Array.isArray(sound.frequency)) {
            playSequence(audioContext, sound.frequency, sound.type, sound.duration);
        } else {
            playTone(audioContext, sound.frequency, sound.type, sound.duration);
        }
    } catch (e) {
        // 音效失败不影响游戏
    }
}

function playTone(audioContext, frequency, type, duration) {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = frequency;
    oscillator.type = type;
    
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration);
}

function playSequence(audioContext, frequencies, type, totalDuration) {
    const noteDuration = totalDuration / frequencies.length;
    
    frequencies.forEach((freq, index) => {
        setTimeout(() => {
            playTone(audioContext, freq, type, noteDuration * 0.8);
        }, index * noteDuration * 1000);
    });
}

function playWinSound() {
    if (!gameState.soundEnabled) return;
    playSound('win');
}

// 震动反馈
function triggerVibration(pattern) {
    if (!gameState.vibrationEnabled || !navigator.vibrate) return;
    
    try {
        if (Array.isArray(pattern)) {
            navigator.vibrate(pattern);
        } else {
            navigator.vibrate(pattern);
        }
    } catch (e) {
        // 震动失败不影响游戏
    }
}

// 主题切换
function toggleTheme() {
    gameState.theme = gameState.theme === 'light' ? 'dark' : 'light';
    document.body.className = `${gameState.theme}-theme`;
    
    const themeIcon = elements.themeToggle.querySelector('i');
    themeIcon.className = gameState.theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
    
    saveStatsToStorage();
}

// 粒子效果
let particles = [];
let particleContext = null;

function initParticles() {
    const canvas = elements.particlesCanvas;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    particleContext = canvas.getContext('2d');
    
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
    
    animateParticles();
}

function createParticleEffect(isWin) {
    if (!particleContext) return;
    
    const colors = isWin ? 
        ['#FFD700', '#FFA500', '#FF6B6B', '#4ECDC4', '#45B7D1'] : 
        ['#FF5252', '#FF4081', '#E040FB', '#7C4DFF'];
    
    const particleCount = isWin ? 80 : 40;
    
    for (let i = 0; i < particleCount; i++) {
        particles.push({
            x: window.innerWidth / 2,
            y: window.innerHeight / 2,
            size: Math.random() * 6 + 2,
            speedX: (Math.random() - 0.5) * 8,
            speedY: (Math.random() - 0.5) * 8,
            color: colors[Math.floor(Math.random() * colors.length)],
            life: 80,
            opacity: 1,
            rotation: Math.random() * 360,
            rotationSpeed: (Math.random() - 0.5) * 8
        });
    }
}

function animateParticles() {
    if (!particleContext) return;
    
    particleContext.clearRect(0, 0, elements.particlesCanvas.width, elements.particlesCanvas.height);
    
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        
        p.x += p.speedX;
        p.y += p.speedY;
        p.life--;
        p.opacity = p.life / 80;
        p.rotation += p.rotationSpeed;
        
        particleContext.save();
        particleContext.globalAlpha = p.opacity;
        particleContext.fillStyle = p.color;
        particleContext.translate(p.x, p.y);
        particleContext.rotate(p.rotation * Math.PI / 180);
        
        if (Math.random() > 0.5) {
            particleContext.beginPath();
            particleContext.arc(0, 0, p.size, 0, Math.PI * 2);
            particleContext.fill();
        } else {
            particleContext.fillRect(-p.size, -p.size, p.size * 2, p.size * 2);
        }
        
        particleContext.restore();
        
        if (p.life <= 0) {
            particles.splice(i, 1);
        }
    }
    
    requestAnimationFrame(animateParticles);
}

// 模态框控制
function showResultModal() {
    elements.resultModal.style.display = 'flex';
}

function hideResultModal() {
    elements.resultModal.style.display = 'none';
}

function showRulesModal() {
    elements.rulesModal.style.display = 'flex';
}

function hideRulesModal() {
    elements.rulesModal.style.display = 'none';
}

function showStatsModal() {
    updateStatsDisplay();
    elements.statsModal.style.display = 'flex';
}

function hideStatsModal() {
    elements.statsModal.style.display = 'none';
}

// 分享成绩
function shareResult() {
    const diffConfig = CONFIG.DIFFICULTIES[gameState.difficulty];
    const timeStr = elements.timerDisplay.textContent;
    const attempts = gameState.attempts;
    const maxAttempts = gameState.maxAttempts;
    const isWin = !gameState.gameOver || attempts <= maxAttempts;
    
    const shareText = isWin ?
        `🎮 我在猜颜色游戏中用了 ${attempts}/${maxAttempts} 次，${timeStr} 猜对了密码！` :
        `🎮 我在猜颜色游戏中挑战${diffConfig.name}难度失败，你能做到更好吗？`;
    
    const shareUrl = window.location.href;
    
    if (navigator.share) {
        navigator.share({
            title: '猜颜色游戏',
            text: shareText,
            url: shareUrl
        }).catch(err => {
            console.log('分享失败:', err);
            fallbackShare(shareText);
        });
    } else {
        fallbackShare(shareText);
    }
}

function fallbackShare(text) {
    navigator.clipboard.writeText(text).then(() => {
        showFeedback('分享文本已复制到剪贴板', 'success');
    }).catch(err => {
        prompt('复制以下文本分享：', text);
    });
}

// 设置变更处理
function handleSettingChange() {
    if (gameState.attempts > 0) {
        if (confirm('更改设置将重新开始游戏，确定吗？')) {
            initGame();
        } else {
            elements.allowDuplicatesCheckbox.checked = gameState.allowDuplicates;
            elements.maxAttemptsSelect.value = gameState.maxAttempts;
            elements.difficultySelect.value = gameState.difficulty;
        }
    } else {
        initGame();
    }
}

// 同步移动端和桌面端设置
function syncMobileSettings() {
    elements.mobileDifficulty.value = gameState.difficulty;
    elements.mobileMaxAttempts.value = gameState.maxAttempts;
    elements.mobileDuplicates.checked = gameState.allowDuplicates;
}

// 设置事件监听
function setupEventListeners() {
    // 游戏控制
    elements.submitBtn.addEventListener('click', submitGuess);
    elements.clearBtn.addEventListener('click', clearSelection);
    elements.restartBtn.addEventListener('click', initGame);
    elements.rulesBtn.addEventListener('click', showRulesModal);
    
    // 结果弹窗
    elements.playAgainBtn.addEventListener('click', () => {
        hideResultModal();
        initGame();
    });
    
    elements.shareResultBtn.addEventListener('click', shareResult);
    
    // 规则弹窗
    elements.closeRules.addEventListener('click', hideRulesModal);
    
    // 统计弹窗
    elements.statsBtn.addEventListener('click', showStatsModal);
    elements.closeStats.addEventListener('click', hideStatsModal);
    elements.resetStatsBtn.addEventListener('click', resetStats);
    
    // 难度选择
    elements.difficultySelect.addEventListener('change', function() {
        gameState.difficulty = this.value;
        handleSettingChange();
        saveStatsToStorage();
        syncMobileSettings();
    });
    
    // 移动端难度选择
    elements.mobileDifficulty.addEventListener('change', function() {
        gameState.difficulty = this.value;
        elements.difficultySelect.value = this.value;
        handleSettingChange();
        saveStatsToStorage();
    });
    
    // 尝试次数选择
    elements.maxAttemptsSelect.addEventListener('change', function() {
        gameState.maxAttempts = parseInt(this.value);
        elements.maxAttemptsDisplay.textContent = gameState.maxAttempts;
        handleSettingChange();
        saveStatsToStorage();
        syncMobileSettings();
    });
    
    // 移动端尝试次数选择
    elements.mobileMaxAttempts.addEventListener('change', function() {
        gameState.maxAttempts = parseInt(this.value);
        elements.maxAttemptsSelect.value = this.value;
        elements.maxAttemptsDisplay.textContent = gameState.maxAttempts;
        handleSettingChange();
        saveStatsToStorage();
    });
    
    // 颜色重复选项
    elements.allowDuplicatesCheckbox.addEventListener('change', function() {
        gameState.allowDuplicates = this.checked;
        handleSettingChange();
        saveStatsToStorage();
        syncMobileSettings();
    });
    
    // 移动端颜色重复选项
    elements.mobileDuplicates.addEventListener('change', function() {
        gameState.allowDuplicates = this.checked;
        elements.allowDuplicatesCheckbox.checked = this.checked;
        handleSettingChange();
        saveStatsToStorage();
    });
    
    // 音效开关
    elements.soundToggle.addEventListener('change', function() {
        gameState.soundEnabled = this.checked;
        saveStatsToStorage();
        if (this.checked) playSound('click');
    });
    
    // 震动开关
    elements.vibrationToggle.addEventListener('change', function() {
        gameState.vibrationEnabled = this.checked;
        saveStatsToStorage();
        if (this.checked) triggerVibration(100);
    });
    
    // 主题切换
    elements.themeToggle.addEventListener('click', toggleTheme);
    
    // 移动端导航
    elements.mobileNavBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            switchPanel(btn.dataset.action);
        });
    });
    
    // 菜单切换（移动端）
    if (elements.menuToggle) {
        elements.menuToggle.addEventListener('click', () => {
            switchPanel('colors');
        });
    }
    
    // 视图切换
    elements.viewDesktopBtn.addEventListener('click', () => {
        gameState.viewMode = 'desktop';
        saveStatsToStorage();
        applyViewMode();
    });
    
    // 关闭设备切换提示
    elements.closeSwitchBtn.addEventListener('click', () => {
        elements.deviceSwitchBanner.style.display = 'none';
    });
    
    // 触摸提示
    elements.dismissHintBtn.addEventListener('click', () => {
        elements.touchHint.style.display = 'none';
        localStorage.setItem('touchHintShown', 'true');
    });
    
    // 点击模态框外部关闭
    window.addEventListener('click', (event) => {
        if (event.target === elements.resultModal) hideResultModal();
        if (event.target === elements.rulesModal) hideRulesModal();
        if (event.target === elements.statsModal) hideStatsModal();
    });
    
    // 键盘快捷键
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            hideResultModal();
            hideRulesModal();
            hideStatsModal();
        }
        if (event.key === 'Enter' && !elements.submitBtn.disabled) {
            submitGuess();
        }
        if ((event.key === 'r' || event.key === 'R') && event.ctrlKey) {
            initGame();
        }
        if (event.key === ' ') {
            event.preventDefault();
            if (!gameState.selectedColor) {
                const firstColor = document.querySelector('.color-option');
                if (firstColor) {
                    selectColor(firstColor.dataset.color);
                }
            }
        }
        if (event.key >= '1' && event.key <= '5' && gameState.selectedColor) {
            const slotIndex = parseInt(event.key) - 1;
            const diffConfig = CONFIG.DIFFICULTIES[gameState.difficulty];
            if (slotIndex < diffConfig.codeLength) {
                placeColor(slotIndex, gameState.selectedColor);
            }
        }
    });
    
    // 窗口大小变化时重新应用视图模式
    window.addEventListener('resize', () => {
        applyViewMode();
    });
}

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    // 加载保存的数据
    loadStatsFromStorage();
    
    // 应用主题
    document.body.className = `${gameState.theme}-theme`;
    const themeIcon = elements.themeToggle.querySelector('i');
    themeIcon.className = gameState.theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
    
    // 应用设置
    elements.soundToggle.checked = gameState.soundEnabled;
    elements.vibrationToggle.checked = gameState.vibrationEnabled;
    elements.difficultySelect.value = gameState.difficulty;
    elements.maxAttemptsSelect.value = gameState.maxAttempts;
    elements.allowDuplicatesCheckbox.checked = gameState.allowDuplicates;
    elements.maxAttemptsDisplay.textContent = gameState.maxAttempts;
    
    // 同步移动端设置
    syncMobileSettings();
    
    // 应用视图模式
    applyViewMode();
    
    // 初始化游戏
    initGame();
    
    // 初始化粒子系统
    initParticles();
    
    // 设置事件监听
    setupEventListeners();
    
    // 更新统计显示
    updateStatsDisplay();
    
    // 显示欢迎信息
    setTimeout(() => {
        showFeedback('欢迎来到猜颜色游戏！选择颜色开始挑战', 'success');
    }, 500);
});