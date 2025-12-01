const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const highScoreEl = document.getElementById("highScore");
const speedEl = document.getElementById("speed");
const statusEl = document.getElementById("status");

const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const restartBtn = document.getElementById("restartBtn");

const tileSize = 20;
const tiles = canvas.width / tileSize;

const directions = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  w: { x: 0, y: -1 },
  s: { x: 0, y: 1 },
  a: { x: -1, y: 0 },
  d: { x: 1, y: 0 },
};

let snake = [];
let food = null;
let velocity = { x: 0, y: 0 };
let queuedDirection = null;
let gameLoop = null;
let gameSpeed = 150;
let score = 0;
let highScore = Number(localStorage.getItem("snake-high-score")) || 0;
let isPaused = false;
let isGameOver = false;

function resetGame() {
  snake = [
    { x: 8, y: 10 },
    { x: 7, y: 10 },
    { x: 6, y: 10 },
  ];
  velocity = { x: 1, y: 0 };
  queuedDirection = null;
  score = 0;
  gameSpeed = 150;
  isPaused = false;
  isGameOver = false;
  statusEl.textContent = "";
  statusEl.classList.remove("status--visible");
  updateHud();
  placeFood();
}

function startGame() {
  if (gameLoop) clearInterval(gameLoop);
  gameLoop = setInterval(step, gameSpeed);
}

function pauseGame() {
  if (isGameOver) return;
  isPaused = !isPaused;
  statusEl.textContent = isPaused ? "Paused" : "";
  statusEl.classList.toggle("status--visible", isPaused);
}

function placeFood() {
  let newFood;
  do {
    newFood = {
      x: Math.floor(Math.random() * tiles),
      y: Math.floor(Math.random() * tiles),
    };
  } while (snake.some((segment) => segment.x === newFood.x && segment.y === newFood.y));
  food = newFood;
}

function updateHud() {
  scoreEl.textContent = score.toString();
  highScoreEl.textContent = highScore.toString();
  speedEl.textContent = `${(150 / gameSpeed).toFixed(1)}x`;
}

function drawCell(x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x * tileSize, y * tileSize, tileSize - 1, tileSize - 1);
}

function drawBoard() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  snake.forEach((segment, index) => {
    const isHead = index === 0;
    drawCell(segment.x, segment.y, isHead ? "#22d3ee" : "#0ea5e9");
  });
  if (food) drawCell(food.x, food.y, "#facc15");
}

function setDirection(newDir) {
  if (!newDir) return;
  const { x, y } = newDir;
  const opposite = snake.length > 1 && snake[0].x + x === snake[1].x && snake[0].y + y === snake[1].y;
  if (!opposite) {
    queuedDirection = newDir;
  }
}

function handleInput(event) {
  const dir = directions[event.key];
  if (!dir) return;
  event.preventDefault();
  setDirection(dir);
}

document.addEventListener("keydown", handleInput);

startBtn.addEventListener("click", () => {
  if (isGameOver) {
    resetGame();
  }
  startGame();
});

pauseBtn.addEventListener("click", pauseGame);
restartBtn.addEventListener("click", () => {
  resetGame();
  startGame();
});

function step() {
  if (isPaused || isGameOver) return;

  if (queuedDirection) {
    velocity = queuedDirection;
    queuedDirection = null;
  }

  const newHead = { x: snake[0].x + velocity.x, y: snake[0].y + velocity.y };

  const hitWall = newHead.x < 0 || newHead.x >= tiles || newHead.y < 0 || newHead.y >= tiles;
  const hitSelf = snake.some((segment) => segment.x === newHead.x && segment.y === newHead.y);

  if (hitWall || hitSelf) {
    endGame();
    return;
  }

  snake.unshift(newHead);

  const ateFood = food && newHead.x === food.x && newHead.y === food.y;
  if (ateFood) {
    score += 10;
    gameSpeed = Math.max(70, gameSpeed - 5);
    placeFood();
    restartLoopWithSpeed();
    updateHud();
  } else {
    snake.pop();
  }

  drawBoard();
}

function restartLoopWithSpeed() {
  clearInterval(gameLoop);
  gameLoop = setInterval(step, gameSpeed);
}

function endGame() {
  isGameOver = true;
  clearInterval(gameLoop);
  statusEl.textContent = "Game Over — press Restart to play again";
  statusEl.classList.add("status--visible");
  if (score > highScore) {
    highScore = score;
    localStorage.setItem("snake-high-score", String(score));
  }
  updateHud();
}

function init() {
  highScoreEl.textContent = highScore.toString();
  resetGame();
  drawBoard();
  statusEl.textContent = "Press Start or arrow keys to begin";
  statusEl.classList.add("status--visible");
}

init();
