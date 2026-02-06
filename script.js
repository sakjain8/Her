// ===== Puzzle Game Configuration =====
const GRID_SIZE = 4;
const TOTAL_PIECES = GRID_SIZE * GRID_SIZE;
const IMAGE_SRC = 'valentine.jpeg';

// ===== DOM Elements =====
const puzzleContainer = document.getElementById('puzzleContainer');
const moveCountEl = document.getElementById('moveCount');
const timerEl = document.getElementById('timer');
const shuffleBtn = document.getElementById('shuffleBtn');
const hintBtn = document.getElementById('hintBtn');
const hintOverlay = document.getElementById('hintOverlay');
const closeHintBtn = document.getElementById('closeHint');
const modalOverlay = document.getElementById('modalOverlay');
const btnYes = document.getElementById('btnYes');
const btnNo = document.getElementById('btnNo');
const celebrationOverlay = document.getElementById('celebrationOverlay');
const floatingHearts = document.getElementById('floatingHearts');

// ===== Game State =====
let state = []; // Array holding piece IDs (0-15, where 15 is empty)
let moveCount = 0;
let timerInterval = null;
let seconds = 0;
let gameStarted = false;
let puzzleSize = 400;

// Fixed starting position (same every time for consistent puzzle)
const STARTING_STATE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 0, 13, 14, 15];

// ===== Initialize Game =====
function init() {
    // Adjust puzzle size for mobile
    if (window.innerWidth <= 500) {
        puzzleSize = 320;
    }

    // Initialize state to fixed starting position
    state = [...STARTING_STATE];

    // Load image and create puzzle
    const img = new Image();
    img.onload = () => {
        renderPuzzle();
    };
    img.onerror = () => {
        console.error('Failed to load image');
        renderPuzzle();
    };
    img.src = IMAGE_SRC;
}

// ===== Create and Render Puzzle =====
function renderPuzzle() {
    puzzleContainer.innerHTML = '';

    const pieceSize = puzzleSize / GRID_SIZE;

    state.forEach((pieceId, position) => {
        const piece = document.createElement('div');
        piece.className = 'puzzle-piece';
        piece.dataset.position = position;
        piece.dataset.pieceId = pieceId;

        if (pieceId === TOTAL_PIECES - 1) {
            // Empty piece (last piece)
            piece.classList.add('empty');
        } else {
            // Calculate background position based on piece ID (original position)
            const row = Math.floor(pieceId / GRID_SIZE);
            const col = pieceId % GRID_SIZE;
            const bgX = -col * pieceSize;
            const bgY = -row * pieceSize;

            piece.style.backgroundImage = `url('${IMAGE_SRC}')`;
            piece.style.backgroundPosition = `${bgX}px ${bgY}px`;
            piece.style.backgroundSize = `${puzzleSize}px ${puzzleSize}px`;
        }

        piece.addEventListener('click', () => handlePieceClick(position));
        puzzleContainer.appendChild(piece);
    });

    highlightMovablePieces();
}

// ===== Handle Piece Click =====
function handlePieceClick(position) {
    const emptyPosition = state.indexOf(TOTAL_PIECES - 1);

    // Check if clicked piece is adjacent to empty space
    if (!isAdjacent(position, emptyPosition)) return;

    // Start timer on first move
    if (!gameStarted) {
        startTimer();
        gameStarted = true;
    }

    // Swap pieces in state
    [state[position], state[emptyPosition]] = [state[emptyPosition], state[position]];

    // Update move count
    moveCount++;
    moveCountEl.textContent = moveCount;

    // Re-render
    renderPuzzle();

    // Check if puzzle is solved
    if (checkWin()) {
        endGame();
    }
}

// ===== Check if Two Positions are Adjacent =====
function isAdjacent(pos1, pos2) {
    const row1 = Math.floor(pos1 / GRID_SIZE);
    const col1 = pos1 % GRID_SIZE;
    const row2 = Math.floor(pos2 / GRID_SIZE);
    const col2 = pos2 % GRID_SIZE;

    const rowDiff = Math.abs(row1 - row2);
    const colDiff = Math.abs(col1 - col2);

    return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
}

// ===== Highlight Movable Pieces =====
function highlightMovablePieces() {
    const emptyPosition = state.indexOf(TOTAL_PIECES - 1);
    const pieces = puzzleContainer.querySelectorAll('.puzzle-piece');

    pieces.forEach((piece, index) => {
        piece.classList.remove('movable');
        if (!piece.classList.contains('empty') && isAdjacent(index, emptyPosition)) {
            piece.classList.add('movable');
        }
    });
}

// ===== Reset Puzzle to Starting Position =====
function resetPuzzle() {
    // Reset game state
    stopTimer();
    gameStarted = false;
    moveCount = 0;
    seconds = 0;
    moveCountEl.textContent = '0';
    timerEl.textContent = '0:00';

    // Set to fixed starting position
    state = [...STARTING_STATE];

    renderPuzzle();
}

// ===== Get Adjacent Positions =====
function getAdjacentPositions(position) {
    const adjacent = [];
    const row = Math.floor(position / GRID_SIZE);
    const col = position % GRID_SIZE;

    if (row > 0) adjacent.push(position - GRID_SIZE); // Up
    if (row < GRID_SIZE - 1) adjacent.push(position + GRID_SIZE); // Down
    if (col > 0) adjacent.push(position - 1); // Left
    if (col < GRID_SIZE - 1) adjacent.push(position + 1); // Right

    return adjacent;
}

// ===== Check Win Condition =====
function checkWin() {
    // Check if all pieces are in their correct positions
    return state.every((pieceId, position) => pieceId === position);
}

// ===== Timer Functions =====
function startTimer() {
    timerInterval = setInterval(() => {
        seconds++;
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        timerEl.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
    }, 1000);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

// ===== End Game =====
function endGame() {
    stopTimer();

    setTimeout(() => {
        modalOverlay.classList.add('active');
    }, 500);
}

// ===== Event Listeners =====
shuffleBtn.addEventListener('click', () => {
    resetPuzzle();
});

hintBtn.addEventListener('click', () => {
    hintOverlay.classList.add('active');
});

closeHintBtn.addEventListener('click', () => {
    hintOverlay.classList.remove('active');
});

hintOverlay.addEventListener('click', (e) => {
    if (e.target === hintOverlay) {
        hintOverlay.classList.remove('active');
    }
});

btnYes.addEventListener('click', () => {
    modalOverlay.classList.remove('active');
    celebrationOverlay.classList.add('active');
    startHeartAnimation();
});

// Track which side the button is on
let btnOnLeft = false;

btnNo.addEventListener('mouseover', () => {
    const btn = btnNo;
    const btnWidth = btn.offsetWidth;

    // Toggle between left and right position (2-3 button widths from center)
    const moveAmount = (2 + Math.random()) * btnWidth;

    // Simply toggle direction each time
    btnOnLeft = !btnOnLeft;
    const randomX = btnOnLeft ? -moveAmount : moveAmount;

    btn.style.transition = 'transform 0.08s ease-out';
    btn.style.transform = `translateX(${randomX}px)`;
});

// ===== Heart Animation =====
function startHeartAnimation() {
    const hearts = ['💕', '💖', '💗', '💝', '💘', '❤️', '💓', '💞'];

    for (let i = 0; i < 50; i++) {
        setTimeout(() => {
            const heart = document.createElement('span');
            heart.className = 'floating-heart';
            heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
            heart.style.left = Math.random() * 100 + '%';
            heart.style.animationDuration = (3 + Math.random() * 2) + 's';
            heart.style.fontSize = (1 + Math.random() * 2) + 'rem';
            floatingHearts.appendChild(heart);

            setTimeout(() => heart.remove(), 5000);
        }, i * 100);
    }
}

// ===== Handle Window Resize =====
window.addEventListener('resize', () => {
    const newSize = window.innerWidth <= 500 ? 320 : 400;
    if (newSize !== puzzleSize) {
        puzzleSize = newSize;
        renderPuzzle();
    }
});

// ===== Start the Game =====
init();
