// TIC TAC TOE EXTREME v2.0
// (c) 1998 CoolDude2000 Productions
// DO NOT STEAL MY JAVASCRIPT!!!

var board = ['', '', '', '', '', '', '', '', ''];
var currentPlayer = 'X';
var gameOver = false;
var vsComputer = false;
var scores = { X: 0, O: 0, tie: 0 };

var WINS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

function handleClick(index) {
  if (gameOver || board[index] !== '') return;
  if (vsComputer && currentPlayer === 'O') return;
  playMove(index);
  if (!gameOver && vsComputer && currentPlayer === 'O') {
    setTimeout(computerMove, 420);
  }
}

function playMove(index) {
  board[index] = currentPlayer;
  renderCell(index);
  var result = checkWinner();
  if (result) {
    endGame(result);
  } else {
    switchPlayer();
  }
}

function renderCell(index) {
  var cell = document.getElementById('c' + index);
  cell.innerHTML = '<span class="mark">' + board[index] + '</span>';
  cell.classList.add('taken');
  cell.classList.add(board[index] === 'X' ? 'x-mark' : 'o-mark');
}

function switchPlayer() {
  currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
  updateCurrentPlayerBar();
}

function checkWinner() {
  for (var i = 0; i < WINS.length; i++) {
    var a = WINS[i][0], b = WINS[i][1], c = WINS[i][2];
    if (board[a] && board[a] === board[b] && board[b] === board[c]) {
      return { winner: board[a], line: WINS[i] };
    }
  }
  if (board.every(function(s) { return s !== ''; })) {
    return { winner: null };
  }
  return null;
}

function endGame(result) {
  gameOver = true;
  var overlay = document.getElementById('result-overlay');
  var titleEl = document.getElementById('result-title');
  var subtitleEl = document.getElementById('result-subtitle');

  if (result.winner) {
    highlightWinnerCells(result.line);
    scores[result.winner]++;
    updateScoreboard();
    if (result.winner === 'X') {
      titleEl.innerHTML = '<span style="color:#ff3333; text-shadow: 0 0 20px #ff0000, 0 0 40px #ff4400;">X WINS!!</span>';
      subtitleEl.innerHTML = '<span style="color:#ff6666">PLAYER 1 IS TOTALLY AWESOME!!! :-D</span>';
    } else {
      titleEl.innerHTML = '<span style="color:#3399ff; text-shadow: 0 0 20px #0066ff, 0 0 40px #0044cc;">O WINS!!</span>';
      subtitleEl.innerHTML = '<span style="color:#6699ff">PLAYER 2 RULES THE UNIVERSE!! XD</span>';
    }
  } else {
    scores.tie++;
    updateScoreboard();
    titleEl.innerHTML = '<span style="color:#ffff00; text-shadow: 0 0 20px #ffff00;">DRAW!!</span>';
    subtitleEl.innerHTML = '<span style="color:#aaaaaa">cats game... nobody wins :-/</span>';
  }

  overlay.classList.remove('hidden');
  var turnText = document.getElementById('turn-text');
  turnText.className = '';
  turnText.textContent = result.winner ? result.winner + ' WINS!!' : 'DRAW!!';
}

function highlightWinnerCells(line) {
  line.forEach(function(i) {
    document.getElementById('c' + i).classList.add('winner-cell');
  });
}

function resetGame() {
  board = ['', '', '', '', '', '', '', '', ''];
  currentPlayer = 'X';
  gameOver = false;

  for (var i = 0; i < 9; i++) {
    var cell = document.getElementById('c' + i);
    cell.innerHTML = '';
    cell.className = 'cell';
    cell.classList.remove('taken', 'x-mark', 'o-mark', 'winner-cell');
  }

  document.getElementById('result-overlay').classList.add('hidden');
  var turnText = document.getElementById('turn-text');
  turnText.className = 'blink';
  turnText.textContent = 'YOUR TURN!!';
  updateCurrentPlayerBar();
}

function resetScores() {
  scores = { X: 0, O: 0, tie: 0 };
  updateScoreboard();
}

function updateScoreboard() {
  document.getElementById('score-x').textContent = scores.X;
  document.getElementById('score-o').textContent = scores.O;
  document.getElementById('score-tie').textContent = scores.tie;
}

function updateCurrentPlayerBar() {
  var nameEl = document.getElementById('current-player-name');
  var p1ind = document.getElementById('p1-indicator');
  var p2ind = document.getElementById('p2-indicator');
  if (currentPlayer === 'X') {
    nameEl.textContent = '1 (X)';
    nameEl.className = 'current-player-x';
    p1ind.style.opacity = '1';
    p2ind.style.opacity = '0.4';
  } else {
    nameEl.textContent = vsComputer ? 'COMPUTER (O)' : '2 (O)';
    nameEl.className = 'current-player-o';
    p1ind.style.opacity = '0.4';
    p2ind.style.opacity = '1';
  }
}

function toggleCPU() {
  vsComputer = !vsComputer;
  var btn = document.getElementById('cpu-toggle');
  if (vsComputer) {
    btn.textContent = '\u25C6 VS COMPUTER: ON';
    btn.classList.add('active');
  } else {
    btn.textContent = '\u25C6 VS COMPUTER: OFF';
    btn.classList.remove('active');
  }
  resetGame();
}

/* === COMPUTER AI (minimax) === */
function computerMove() {
  if (gameOver) return;
  var best = getBestMove();
  playMove(best);
}

function getBestMove() {
  // Try to win first
  for (var i = 0; i < 9; i++) {
    if (board[i] === '') {
      board[i] = 'O';
      if (checkWinner()) { board[i] = ''; return i; }
      board[i] = '';
    }
  }
  // Block player from winning
  for (var i = 0; i < 9; i++) {
    if (board[i] === '') {
      board[i] = 'X';
      if (checkWinner()) { board[i] = ''; return i; }
      board[i] = '';
    }
  }
  // Take center
  if (board[4] === '') return 4;
  // Take a corner
  var corners = [0, 2, 6, 8];
  var freeCorners = corners.filter(function(c) { return board[c] === ''; });
  if (freeCorners.length > 0) return freeCorners[Math.floor(Math.random() * freeCorners.length)];
  // Take any free cell
  var free = [];
  for (var i = 0; i < 9; i++) { if (board[i] === '') free.push(i); }
  return free[Math.floor(Math.random() * free.length)];
}

/* === ANIMATED VISITOR COUNTER (fake lol) === */
(function() {
  var counter = document.getElementById('visitor-counter');
  if (!counter) return;
  var base = 1337;
  var displayed = base;
  setInterval(function() {
    if (Math.random() < 0.15) {
      displayed++;
      var str = String(displayed).padStart(6, '0');
      counter.textContent = str;
    }
  }, 5000);
})();

/* === CURSOR TRAIL (90s classic!) === */
(function() {
  var trail = [];
  var colors = ['#ff0000','#ff8800','#ffff00','#00ff00','#00ffff','#0088ff','#ff00ff'];
  for (var i = 0; i < 8; i++) {
    var dot = document.createElement('div');
    dot.style.cssText = [
      'position:fixed',
      'width:8px',
      'height:8px',
      'border-radius:50%',
      'pointer-events:none',
      'z-index:9999',
      'opacity:0',
      'transition:opacity 0.3s',
      'background:' + colors[i % colors.length]
    ].join(';');
    document.body.appendChild(dot);
    trail.push({ el: dot, x: -100, y: -100 });
  }

  var mouseX = -100, mouseY = -100;
  document.addEventListener('mousemove', function(e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function animateTrail() {
    var px = mouseX, py = mouseY;
    for (var i = 0; i < trail.length; i++) {
      var t = trail[i];
      t.x += (px - t.x) * 0.35;
      t.y += (py - t.y) * 0.35;
      var size = 8 - i;
      t.el.style.left = (t.x - size / 2) + 'px';
      t.el.style.top  = (t.y - size / 2) + 'px';
      t.el.style.width = size + 'px';
      t.el.style.height = size + 'px';
      t.el.style.opacity = (1 - i / trail.length) * 0.85;
      t.el.style.background = colors[i % colors.length];
      px = t.x;
      py = t.y;
    }
    requestAnimationFrame(animateTrail);
  }
  animateTrail();
})();
