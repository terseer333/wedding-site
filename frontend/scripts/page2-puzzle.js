let puzzleMoves = 0;
let puzzleStartTime = null;
let puzzleTimerInterval = null;
const puzzleImg = "https://lh3.googleusercontent.com/aida/AP1WRLt92p2G7eoVZcImckNgLmuEgg_Q5Jor1DEuNlSydei5wfyqm9RtcZW5yHHLjvrM6VPPPKpjZLdFX-WmG8J6Gk5DP1lTzc5hx8V-OcKTuHeIStAj33i9ErgAWG1sYSOL3Zvo472OW0JQ25O04D3nXXPlPKvN2so29S-yu4eX_SK22lPUopyEEXMX5u0ZbAWgi4Up0zb289R1XJL3xT6OyAUsVrMt6iU96i2HEIIwrYpyFd7aqsXjQPAYhg";
let tiles = [0, 1, 2, 3, 4, 5, 6, 7, null];

function initPuzzle() {
  shufflePuzzle();
}

function shufflePuzzle() {
  puzzleMoves = 0;
  document.getElementById('move-count').innerText = '0';
  document.getElementById('puzzle-win').classList.add('hidden');
  document.getElementById('puzzle-win').classList.remove('scale-100');

  do {
    tiles = [0, 1, 2, 3, 4, 5, 6, 7, null].sort(() => Math.random() - 0.5);
  } while (!isSolvable(tiles));

  renderPuzzle();
}

function isSolvable(arr) {
  let inversions = 0;
  const flat = arr.filter(x => x !== null);
  for (let i = 0; i < flat.length; i++) {
    for (let j = i + 1; j < flat.length; j++) {
      if (flat[i] > flat[j]) inversions++;
    }
  }
  return inversions % 2 === 0;
}

function renderPuzzle() {
  const board = document.getElementById('puzzle-board');
  board.innerHTML = '';
  tiles.forEach((tile, index) => {
    const div = document.createElement('div');
    div.className = 'puzzle-tile' + (tile === null ? ' empty' : '');
    if (tile !== null) {
      const x = (tile % 3) * 100;
      const y = Math.floor(tile / 3) * 100;
      div.style.backgroundImage = `url(${puzzleImg})`;
      div.style.backgroundPosition = `-${x}px -${y}px`;
      div.onclick = () => moveTile(index);
    }
    board.appendChild(div);
  });
  checkWin();
}

function moveTile(index) {
  const emptyIndex = tiles.indexOf(null);
  const isAdjacent = (
    (index === emptyIndex - 1 && index % 3 !== 2) ||
    (index === emptyIndex + 1 && index % 3 !== 0) ||
    (index === emptyIndex - 3) ||
    (index === emptyIndex + 3)
  );

  if (isAdjacent) {
    [tiles[index], tiles[emptyIndex]] = [tiles[emptyIndex], tiles[index]];
    puzzleMoves++;
    document.getElementById('move-count').innerText = puzzleMoves;
    renderPuzzle();
  }
}

function startPuzzleTimer() {
  if (puzzleStartTime) return;
  puzzleStartTime = Date.now();
  clearInterval(puzzleTimerInterval);
  puzzleTimerInterval = setInterval(() => {
    const elapsed = Math.floor((Date.now() - puzzleStartTime) / 1000);
    const mins = String(Math.floor(elapsed / 60)).padStart(2, '0');
    const secs = String(elapsed % 60).padStart(2, '0');
    document.getElementById('timer').innerText = `${mins}:${secs}`;
  }, 1000);
}

function stopPuzzleTimer() {
  clearInterval(puzzleTimerInterval);
  puzzleTimerInterval = null;
  puzzleStartTime = null;
}

function checkWin() {
  const isWin = tiles.every((tile, index) => {
    if (index === 8) return tile === null;
    return tile === index;
  });
  if (isWin && puzzleMoves > 0) {
    stopPuzzleTimer();
    triggerConfetti();
    document.getElementById('puzzle-win').classList.remove('hidden');
    setTimeout(() => document.getElementById('puzzle-win').classList.add('scale-100'), 50);
    API.logVisit(2);
    setTimeout(() => transitionToPage('page-message'), 3000);
  }
}

function triggerConfetti() {
  for (let i = 0; i < 50; i++) {
    const confetti = document.createElement('div');
    confetti.className = 'confetti';
    confetti.style.left = Math.random() * 100 + 'vw';
    confetti.style.top = '-10px';
    confetti.style.backgroundColor = ['#f4a7b9', '#ffd9e0', '#894c5c', '#fcd34d'][Math.floor(Math.random() * 4)];
    confetti.style.transform = `rotate(${Math.random() * 360}deg)`;
    document.body.appendChild(confetti);

    const animation = confetti.animate([
      { transform: `translate3d(0, 0, 0) rotate(0deg)`, opacity: 1 },
      { transform: `translate3d(${(Math.random() - 0.5) * 200}px, 100vh, 0) rotate(${Math.random() * 1000}deg)`, opacity: 0 }
    ], {
      duration: 2000 + Math.random() * 3000,
      easing: 'cubic-bezier(0, .9, .57, 1)'
    });

    animation.onfinish = () => confetti.remove();
  }
}

function hint() {
  const tilesEls = document.querySelectorAll('.puzzle-tile');
  tiles.forEach((tile, index) => {
    if (tile !== null && tile === index) {
      tilesEls[index].classList.add('ring-4', 'ring-primary-container');
      setTimeout(() => tilesEls[index].classList.remove('ring-4', 'ring-primary-container'), 1000);
    }
  });
}
