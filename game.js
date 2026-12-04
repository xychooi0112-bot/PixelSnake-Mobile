
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("score");
const highScoreDisplay = document.getElementById("highScore");
const message = document.getElementById("message");
const startBtn = document.getElementById("startBtn");

const grid = 20;

let snake;
let food;
let direction;
let nextDirection;
let score;
let highScore = Number(localStorage.getItem("pixelSnakeHighScore")) || 0;
highScoreDisplay.textContent = highScore;
let gameLoop;
let running = false;
let paused = false;
let goldFlashTimer = 0;
let goldParticles = []
let countdownValue = null;
let audioContext = null;
let soundEnabled = true;
const soundBtn = document.getElementById("soundBtn");
soundBtn.addEventListener("click", () => {
    soundEnabled = !soundEnabled;

    if (soundEnabled) {
        soundBtn.textContent = "SOUND: ON 🔊";
    } else {
        soundBtn.textContent = "SOUND: OFF 🔇";
    }
});
const difficultySelect = document.getElementById("difficulty");

const difficultySpeeds = {
    easy: 180,
    normal: 120,
    hard: 80
};
// 開始遊戲

function startCountdown() {
    let count = 3;

    countdownValue = count;
    drawGame();

    const countdown = setInterval(() => {
        count--;

        if (count > 0) {
            countdownValue = count;
            drawGame();
        } else if (count === 0) {
            countdownValue = "GO!";
            drawGame();
        } else {
            clearInterval(countdown);

            countdownValue = null;
            message.textContent = "";
            drawGame();

            running = true;

            const selectedDifficulty = difficultySelect.value;
            const gameSpeed = difficultySpeeds[selectedDifficulty];

            gameLoop = setInterval(updateGame, gameSpeed);
        }
    }, 1000);
}
    function startGame() {
    clearInterval(gameLoop);
    paused = false;
    snake = [
        { x: 200, y: 200 },
        { x: 180, y: 200 },
        { x: 160, y: 200 }
    ];

    direction = "RIGHT";
    nextDirection = "RIGHT";
    score = 0;

    scoreDisplay.textContent = score;
    message.textContent = "GOOD LUCK!";
    startBtn.textContent = "RESTART";

    createFood();
running = false;
drawGame();

startCountdown();
}
// 隨機產生食物

function playGoldenSound() {
    if (!soundEnabled || !audioContext) return;

    const notes = [880, 1175, 1568];
    const now = audioContext.currentTime;

    notes.forEach((frequency, index) => {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = frequency;

        const startTime = now + index * 0.12;

        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.linearRampToValueAtTime(0.25, startTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(
            0.001, startTime + 0.3
        );

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start(startTime);
        oscillator.stop(startTime + 0.3);
    });
}

function playAppleSound() {
    if (!soundEnabled || !audioContext) return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    const now = audioContext.currentTime;

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(660, now);
    oscillator.frequency.exponentialRampToValueAtTime(
        990, now + 0.08
    );

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(
        0.001, now + 0.16
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start(now);
    oscillator.stop(now + 0.17);
}
function playGameOverSound() {
    if (!soundEnabled || !audioContext) return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    const now = audioContext.currentTime;

    oscillator.type = "sawtooth";

    oscillator.frequency.setValueAtTime(440, now);
    oscillator.frequency.exponentialRampToValueAtTime(
        110, now + 0.5
    );

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.2, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(
        0.001, now + 0.55
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start(now);
    oscillator.stop(now + 0.56);
}
function createFood() {
    do {
        food = {
            x: Math.floor(Math.random() * 20) * grid,
            y: Math.floor(Math.random() * 20) * grid,
            gold: Math.random() < 0.20
        };
    } while (
        snake.some(part =>
            part.x === food.x &&
            part.y === food.y
        )
    );
}

// 更新遊戲
function updateGame() {
    direction = nextDirection;

    const head = { ...snake[0] };

    if (direction === "UP") head.y -= grid;
    if (direction === "DOWN") head.y += grid;
    if (direction === "LEFT") head.x -= grid;
    if (direction === "RIGHT") head.x += grid;

    const eating =
        head.x === food.x && head.y === food.y;

    const body = eating ? snake : snake.slice(0, -1);

    const hitWall =
        head.x < 0 ||
        head.x >= canvas.width ||
        head.y < 0 ||
        head.y >= canvas.height;

    const hitSelf = body.some(part =>
        part.x === head.x && part.y === head.y
    );

    if (hitWall || hitSelf) {
        endGame();
        return;
    }

    snake.unshift(head);

if (food.gold) {
    goldFlashTimer = 6;
}    
if (eating) {
if (food.gold) {
    goldFlashTimer = 6;
    createGoldParticles(
        food.x + grid / 2,
        food.y + grid / 2
    );
}

score += food.gold ? 50 : 10;

scoreDisplay.textContent = score;
if (food.gold) {
    message.textContent = "GOLDEN APPLE! +50";
    playGoldenSound();

    setTimeout(() => {
        if (running) {
            message.textContent = "";
        }
    }, 1000);

} else {
    message.textContent = "APPLE! +10";
    playAppleSound();

    setTimeout(() => {
        if (running) {
            message.textContent = "";
        }
    }, 1000);
}
    if (score > highScore) {
        highScore = score;

        localStorage.setItem(
            "pixelSnakeHighScore",
            highScore
        );

        highScoreDisplay.textContent = highScore;
    }

    createFood();

    } else {
        snake.pop();
    }

    drawGame();
}

// 繪製遊戲
// GOLDEN PARTICLE EXPLOSION
function createGoldParticles(x, y) {
    for (let i = 0; i < 12; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.5 + Math.random() * 2;

        goldParticles.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 18,
            size: 2 + Math.random() * 3
        });
    }
}
function drawGame() {
    ctx.fillStyle = "#101010";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
// COUNTDOWN ONLY
if (countdownValue !== null) {
    const pulse = 1 + Math.sin(Date.now() / 120) * 0.08;

    ctx.save();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `bold ${72 * pulse}px monospace`;

    ctx.fillStyle = countdownValue === "GO!" ? "#ffd700" : "#aaff00";
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 25;

    ctx.fillText(
        countdownValue,
        canvas.width / 2,
        canvas.height / 2
    );

    ctx.restore();
    return;
}
const pulse = 0.65 + Math.sin(Date.now() / 180) * 0.35;

ctx.save();

ctx.globalAlpha = food.gold ? pulse : 1;
ctx.shadowColor = food.gold ? "#ffd700" : "transparent";
ctx.shadowBlur = food.gold ? 18 : 0;

ctx.fillStyle = food.gold ? "#ffd700" : "#ff3333";

ctx.fillRect(
    food.x,
    food.y,
    grid,
    grid
);

ctx.restore();

    snake.forEach((part, index) => {
        ctx.fillStyle = index === 0
            ? "#aaff00"
            : "#00cc55";

        ctx.fillRect(
            part.x, part.y, grid - 2, grid - 2
        );
    });

    // GOLDEN FLASH EFFECT
    if (goldFlashTimer > 0) {
        ctx.fillStyle = "rgba(255, 215, 0, 0.25)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        goldFlashTimer--;
    }

  // GOLDEN PARTICLE ANIMATION
  goldParticles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.life--;

      ctx.globalAlpha = Math.max(p.life / 18, 0);
      ctx.fillStyle = "#ffd700";
      ctx.shadowColor = "#ffd700";
      ctx.shadowBlur = 10;

      ctx.fillRect(p.x, p.y, p.size, p.size);
  });

  goldParticles = goldParticles.filter(p => p.life > 0);

  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
// COUNTDOWN DISPLAY
if (countdownValue !== null) {
    ctx.save();

    const pulse = 1 + Math.sin(Date.now() / 120) * 0.08;

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `bold ${72 * pulse}px monospace`;

    ctx.fillStyle = countdownValue === "GO!" ? "#ffdf00" : "#aaff00";
    ctx.shadowColor = countdownValue === "GO!" ? "#ffdf00" : "#00ff66";
    ctx.shadowBlur = 25;

    ctx.fillText(
        countdownValue,
        canvas.width / 2,
        canvas.height / 2
    );

    ctx.restore();
}
// PAUSED DISPLAY
if (paused) {
    ctx.save();

    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 42px monospace";

    ctx.fillStyle = "#aaff00";
    ctx.shadowColor = "#00ff66";
    ctx.shadowBlur = 20;

    ctx.fillText(
        "PAUSED",
        canvas.width / 2,
        canvas.height / 2
    );

    ctx.restore();
}
}

// 結束遊戲
function endGame() {
    running = false;
    clearInterval(gameLoop);
    playGameOverSound();
    message.textContent = "GAME OVER! SCORE: " + score;
    startBtn.textContent = "PLAY AGAIN";
}

// 鍵盤控制
document.addEventListener("keydown", function(event) {

    if (!audioContext) {
        audioContext = new (
            window.AudioContext || window.webkitAudioContext
        )();
    }

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }

    const key = event.key.toLowerCase();
if (key === "p"|| key === " "){
    event.preventDefault();
    if (!running) return;

    paused = !paused;

    if (paused) {
        clearInterval(gameLoop);
        message.textContent = "";
    } else {
        message.textContent = "";

        const selectedDifficulty = difficultySelect.value;
        const gameSpeed = difficultySpeeds[selectedDifficulty];

        gameLoop = setInterval(updateGame, gameSpeed);
    }
    drawGame();
    return;
}
    const controls = {
        arrowup: "UP",
        w: "UP",
        arrowdown: "DOWN",
        s: "DOWN",
        arrowleft: "LEFT",
        a: "LEFT",
        arrowright: "RIGHT",
        d: "RIGHT"
    };

    const newDirection = controls[key];

    if (!newDirection) return;

    event.preventDefault();

    if (!running) return;

    if (
        (newDirection === "UP" && direction !== "DOWN") ||
        (newDirection === "DOWN" && direction !== "UP") ||
        (newDirection === "LEFT" && direction !== "RIGHT") ||
        (newDirection === "RIGHT" && direction !== "LEFT")
    ) {
        nextDirection = newDirection;
    }
});
// 開始按鈕

// MOBILE TOUCH CONTROLS
document.querySelectorAll(".mobile-controls button").forEach(button => {
    button.addEventListener("pointerdown", event => {
        event.preventDefault();

        if (!running) return;

        const newDirection = button.dataset.direction;

        if (
            (newDirection === "UP" && direction !== "DOWN") ||
            (newDirection === "DOWN" && direction !== "UP") ||
            (newDirection === "LEFT" && direction !== "RIGHT") ||
            (newDirection === "RIGHT" && direction !== "LEFT")
        ) {
            nextDirection = newDirection;
        }
    });
});
startBtn.addEventListener("click", startGame);

// REGISTER SERVICE WORKER
if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./service-worker.js")
            .then(registration => {
                console.log("Service Worker registered:", registration.scope);
            })
            .catch(error => {
                console.log("Service Worker registration failed:", error);
            });
    });
}
