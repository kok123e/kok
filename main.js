<!DOCTYPE html>
<html lang="pl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Unikaj przeszkód - Gra</title>
    <link rel="stylesheet" href="style.css">

    <!-- Informacja o URL gry (tylko do wyświetlenia) -->
    <!-- Gra będzie dostępna pod: https://Gra.pl/ -->
</head>
<body>
    <div id="menu">
        <h1>Unikaj przeszkód!</h1>
        <p>Gra online: <a href="https://Gra.pl/" target="_blank">Kliknij tutaj, aby zagrać</a></p>
        <button id="startBtn">Start</button>
        <button id="instructionsBtn">Instrukcje</button>
        <button id="levelMenuBtn">Wybór poziomu</button>
        <p id="instructionsText" style="display:none;">
            Steruj kwadratem strzałkami góra/dół.<br>
            Unikaj przeszkód i zbieraj punkty!
        </p>
    </div>

    <!-- Reszta gry pozostaje bez zmian -->
    <div id="levelMenu" style="display:none;">
        <h2>Wybierz poziom</h2>
        <div id="levelsContainer"></div>
        <button id="backBtn">Powrót do menu głównego</button>
    </div>

    <div id="gameContainer" style="display:none;">
        <canvas id="gameCanvas" width="800" height="600"></canvas>
        <p>Wynik: <span id="score">0</span> | Poziom: <span id="levelDisplay">1</span></p>
        <button id="pauseBtn">Pauza</button>
        <button id="restartBtn">Restart</button>
    </div>

    <audio id="bgMusic" loop>
        <source src="832747__silverillusionist__elysian-depths-loop-120-bpm-8-bars.wav" type="audio/wav">
        Twoja przeglądarka nie obsługuje elementu audio.
    </audio>

    <script src="main.js"></script>
</body>
</html>
// ELEMENTY DOM
const startBtn = document.getElementById('startBtn');
const instructionsBtn = document.getElementById('instructionsBtn');
const instructionsText = document.getElementById('instructionsText');
const levelMenuBtn = document.getElementById('levelMenuBtn');
const menu = document.getElementById('menu');

const levelMenu = document.getElementById('levelMenu');
const levelsContainer = document.getElementById('levelsContainer');
const backBtn = document.getElementById('backBtn');

const gameContainer = document.getElementById('gameContainer');
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const levelDisplay = document.getElementById('levelDisplay');
const pauseBtn = document.getElementById('pauseBtn');
const restartBtn = document.getElementById('restartBtn');

const bgMusic = document.getElementById('bgMusic');

// ZMIENNE GRY
let player = { x: 50, y: 275, width: 50, height: 50, dy: 0 };
let obstacles = [];
let score = 0;
let level = 1;
let paused = false;

let obstacleSpeed = 4;
let spawnInterval = 1500;
let spawnTimer;

const maxLevel = 50;
const unlockedLevel = parseInt(localStorage.getItem('unlockedLevel')) || 1;

// FUNKCJE MENU
startBtn.addEventListener('click', () => startGame(1));

instructionsBtn.addEventListener('click', () => {
    instructionsText.style.display = instructionsText.style.display === 'none' ? 'block' : 'none';
});

levelMenuBtn.addEventListener('click', showLevelMenu);
backBtn.addEventListener('click', () => {
    levelMenu.style.display = 'none';
    menu.style.display = 'block';
});

// WYŚWIETLANIE POZIOMÓW
function showLevelMenu() {
    menu.style.display = 'none';
    levelMenu.style.display = 'block';
    levelsContainer.innerHTML = '';

    for (let i = 1; i <= maxLevel; i++) {
        const btn = document.createElement('button');
        btn.textContent = 'Poziom ' + i;
        if (i > unlockedLevel) btn.disabled = true;
        btn.addEventListener('click', () => startGame(i));
        levelsContainer.appendChild(btn);
    }
}

// START GRY
function startGame(selectedLevel) {
    level = selectedLevel;
    score = 0;
    obstacleSpeed = 3 + level * 0.2;
    spawnInterval = Math.max(500, 1500 - level * 20);
    levelDisplay.textContent = level;
    scoreElement.textContent = score;
    player.y = canvas.height / 2 - player.height / 2;
    obstacles = [];

    menu.style.display = 'none';
    levelMenu.style.display = 'none';
    gameContainer.style.display = 'block';

    bgMusic.play().catch(() => {});

    clearInterval(spawnTimer);
    spawnTimer = setInterval(spawnObstacle, spawnInterval);

    requestAnimationFrame(gameLoop);
}

// OBIEKT GRACZA I OBIEKT PRZESZKÓD
function spawnObstacle() {
    const height = Math.random() * 100 + 50;
    const y = Math.random() * (canvas.height - height);
    obstacles.push({ x: canvas.width, y, width: 50, height });
}

function updateObstacles() {
    for (let i = obstacles.length - 1; i >= 0; i--) {
        obstacles[i].x -= obstacleSpeed;

        // kolizja
        if (
            player.x < obstacles[i].x + obstacles[i].width &&
            player.x + player.width > obstacles[i].x &&
            player.y < obstacles[i].y + obstacles[i].height &&
            player.y + player.height > obstacles[i].y
        ) {
            gameOver();
            return;
        }

        // punkt
        if (obstacles[i].x + obstacles[i].width < 0) {
            obstacles.splice(i, 1);
            score++;
            scoreElement.textContent = score;
            checkLevelUp();
        }
    }
}

// AWANS POZIOMU
function checkLevelUp() {
    const newLevel = Math.floor(score / 10) + 1;
    if (newLevel > level && level < maxLevel) {
        level = newLevel;
        levelDisplay.textContent = level;
        obstacleSpeed += 0.5;
        spawnInterval = Math.max(500, spawnInterval - 50);
        clearInterval(spawnTimer);
        spawnTimer = setInterval(spawnObstacle, spawnInterval);
        alert('Poziom ' + level + '!');
        unlockNextLevel();
    }
}

// ODBLOKOWANIE POZIOMU
function unlockNextLevel() {
    let currentUnlocked = parseInt(localStorage.getItem('unlockedLevel')) || 1;
    if (level >= currentUnlocked && level < maxLevel) {
        localStorage.setItem('unlockedLevel', level + 1);
    }
}

// GRA
function gameLoop() {
    if (paused) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // gracz
    ctx.fillStyle = 'red';
    ctx.fillRect(player.x, player.y, player.width, player.height);

    // przeszkody
    ctx.fillStyle = 'green';
    obstacles.forEach(obs => ctx.fillRect(obs.x, obs.y, obs.width, obs.height));

    updateObstacles();

    requestAnimationFrame(gameLoop);
}

// KLAWISZE
document.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp') player.y -= 20;
    if (e.key === 'ArrowDown') player.y += 20;
});

// PAUZA
pauseBtn.addEventListener('click', () => {
    paused = !paused;
    if (!paused) requestAnimationFrame(gameLoop);
    pauseBtn.textContent = paused ? 'Wznów' : 'Pauza';
});

// RESTART
restartBtn.addEventListener('click', () => startGame(level));

// KONIEC GRY
function gameOver() {
    alert('Koniec gry! Twój wynik: ' + score);
    startGame(level);
}
