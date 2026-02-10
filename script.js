/* --- CONFIGURATION --- */
const ROWS = 5;
const COLS = 5;
const MINES_COUNT = 5;

/* --- STATE VARIABLES --- */
let boardState = [];
let mines = [];
let currentPlayer = 'X';
let gameActive = true;
let safeSquaresLeft = 0;

/* --- DOM ELEMENTS --- */
const boardElement = document.getElementById('game-area'); 
const statusDisplay = document.getElementById('statusMessage');
const turnDisplay = document.getElementById('currentPlayerDisplay');

/* --- INITIALIZATION --- */
function initGame() {
    boardState = Array(ROWS).fill(null).map(() => Array(COLS).fill(null));
    mines = [];
    currentPlayer = 'X';
    gameActive = true;
    safeSquaresLeft = (ROWS * COLS) - MINES_COUNT;
    
    statusDisplay.innerText = '';
    turnDisplay.innerText = `Turn: Player X`;
    boardElement.innerHTML = '';
    
    let placedMines = 0;
    while (placedMines < MINES_COUNT) {
        let r = Math.floor(Math.random() * ROWS);
        let c = Math.floor(Math.random() * COLS);
        if (!mines.some(m => m.r === r && m.c === c)) {
            mines.push({r, c});
            placedMines++;
        }
    }
    
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.r = r;
            cell.dataset.c = c;
            cell.addEventListener('click', () => handleCellClick(r, c, cell));
            boardElement.appendChild(cell);
        }
    }
}

/* --- GAMEPLAY LOGIC --- */
function handleCellClick(r, c, cellElement) {
    if (!gameActive || boardState[r][c] !== null) return;

    if (mines.some(m => m.r === r && m.c === c)) {
        explodeMine(r, c, cellElement);
        return;
    }

    boardState[r][c] = currentPlayer;
    cellElement.classList.add('revealed', currentPlayer.toLowerCase());
    cellElement.innerHTML = currentPlayer;
    
    const adjacentMines = countAdjacentMines(r, c);
    if (adjacentMines > 0) {
        const clue = document.createElement('span');
        clue.classList.add(`num-${Math.min(adjacentMines, 4)}`);
        clue.innerText = adjacentMines;
        cellElement.appendChild(clue);
    }

    safeSquaresLeft--;

    if (checkWin()) {
        statusDisplay.innerText = `Player ${currentPlayer} Wins!`;
        statusDisplay.style.color = '#00ff00';
        gameActive = false;
        return;
    }

    if (safeSquaresLeft === 0) {
        statusDisplay.innerText = "It's a Draw!";
        statusDisplay.style.color = '#fff';
        gameActive = false;
        return;
    }

    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    turnDisplay.innerText = `Turn: Player ${currentPlayer}`;
}

function explodeMine(r, c, cellElement) {
    cellElement.classList.add('mine');
    cellElement.innerHTML = '💣';
    gameActive = false;
    let winner = currentPlayer === 'X' ? 'O' : 'X';
    statusDisplay.innerText = `BOOM! Player ${currentPlayer} hit a mine. Player ${winner} Wins!`;
    statusDisplay.style.color = '#ff4d4d';
    revealAllMines();
}

function revealAllMines() {
    mines.forEach(m => {
        const index = m.r * COLS + m.c;
        const cell = boardElement.children[index];
        if (!cell.classList.contains('mine')) {
            cell.classList.add('revealed');
            cell.innerHTML = '💣';
        }
    });
}

function countAdjacentMines(row, col) {
    let count = 0;
    for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
            const nr = row + i;
            const nc = col + j;
            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
                if (mines.some(m => m.r === nr && m.c === nc)) count++;
            }
        }
    }
    return count;
}

function checkWin() {
    const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            if (boardState[r][c] !== currentPlayer) continue;
            for (let [dr, dc] of dirs) {
                if (checkLine(r, c, dr, dc)) return true;
            }
        }
    }
    return false;
}

function checkLine(r, c, dr, dc) {
    for (let i = 1; i < 4; i++) {
        const nr = r + dr * i;
        const nc = c + dc * i;
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS || boardState[nr][nc] !== currentPlayer) {
            return false;
        }
    }
    return true;
}

function simulateLoading() {
    const bar = document.querySelector('.neon-line');
    const gameContainer = document.getElementById('game-container');
    let width = 0;

    const interval = setInterval(() => {
        if (width >= 100) {
            clearInterval(interval);
            gameContainer.classList.remove('hidden');
            gameContainer.classList.add('visible');
            initGame();
        } else {
            width++;
            bar.style.width = width + '%';
        }
    }, 10);
}

const footer = document.getElementById('interactiveFooter');
const navItems = document.querySelectorAll('.nav-item');

if (footer) {
    footer.addEventListener('mousemove', (e) => {
        const rect = footer.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const moveX = ((x / rect.width) - 0.5) * 30;

        navItems.forEach(item => {
            item.style.transform = `translateX(${moveX}px)`;
        });
    });

    footer.addEventListener('mouseleave', () => {
        navItems.forEach(item => {
            item.style.transform = `translateX(0px)`;
        });
    });
}

/* --- ANIMATION LOOP --- */
let row1Pos = 0;
let row2Pos = -4000;

function animateMarquee() {
    const row1 = document.getElementById('row1');
    const row2 = document.getElementById('row2');
    
    // 1. MARQUEE RULES
    if (row1 && row2) {
        let speed = 0.5; 
        speed += window.scrollY * 0.005; 

        row1Pos -= speed; 
        row2Pos += speed; 

        if (row1Pos <= -4000) row1Pos = 0;
        if (row2Pos >= 0) row2Pos = -4000; 

        row1.style.transform = `translateX(${row1Pos}px)`;
        row2.style.transform = `translateX(${row2Pos}px)`;
    }

    // 2. STICKY TEXT REVEAL LOGIC
    const track = document.querySelector('.reveal-track');
    const revealWords = document.querySelectorAll('.reveal-word');

    if (track && revealWords.length > 0) {
        const rect = track.getBoundingClientRect();
        const windowHeight = window.innerHeight;
        
        // "Progress" is calculated based on how far the TRACK TOP is from the viewport top.
        // We want animation to run while the track is scrolling (negative top value).
        // rect.top goes from 0 (start) to -trackHeight (end) roughly.
        
        // Calculate the total scrollable distance of the track
        const scrollableDistance = rect.height - windowHeight;
        
        // Calculate how much we have scrolled INTO the track
        // rect.top is initially positive/zero. It becomes negative as we scroll down.
        // We invert it to get positive scroll distance.
        const scrolled = -rect.top;
        
        // Calculate percentage (0 to 1)
        let progress = scrolled / scrollableDistance;
        progress = Math.max(0, Math.min(1, progress));
        
        // Map progress to words
        const wordsToActive = Math.floor(progress * (revealWords.length + 1));
        
        revealWords.forEach((word, index) => {
            if (index < wordsToActive) {
                word.classList.add('active');
            } else {
                word.classList.remove('active');
            }
        });
    }

    requestAnimationFrame(animateMarquee);
}

requestAnimationFrame(animateMarquee);

window.onload = simulateLoading;