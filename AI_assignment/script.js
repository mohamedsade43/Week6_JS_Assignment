
const canvas = document.querySelector("#gameCanvas");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.querySelector("#score");
const missedDisplay = document.querySelector("#missed");

const message = document.querySelector("#game-message");
const startBtn = document.querySelector("#start-btn");
const restartBtn = document.querySelector("#restart-btn");

const leftBtn = document.querySelector("#left-btn");
const rightBtn = document.querySelector("#right-btn");

// Game settings
const TARGET_SCORE = 10;
const MAX_MISSED = 3;

// Game variables
let score = 0;
let missed = 0;

let gameRunning = false;
let gameOver = false;

let stars = [];

let player = {
    x: 260,
    y: 350,
    width: 80,
    height: 25,
    speed: 6
};

let keys = {
    left: false,
    right: false
};

let animationId = null;
let spawnTimer = 0;
let lastTime = 0;

// Start game
function startGame() {

    if (gameRunning) return;

    resetGame();

    gameRunning = true;
    gameOver = false;

    message.style.display = "none";

    startBtn.textContent = "Playing...";

    lastTime = 0;
    animationId = requestAnimationFrame(gameLoop);
}

// Reset game
function resetGame() {

    score = 0;
    missed = 0;

    stars = [];

    player.x = 260;

    spawnTimer = 0;

    keys.left = false;
    keys.right = false;

    updateScore();

    drawGame();
}

// Update score
function updateScore() {

    scoreDisplay.textContent = score;
    missedDisplay.textContent = `${missed} / ${MAX_MISSED}`;

}

// Create a falling star
function createStar() {

    stars.push({
        x: Math.random() * (canvas.width - 30) + 15,
        y: -20,
        radius: 12,
        speed: 2 + Math.random() * 2
    });

}

// Draw player
function drawPlayer() {

    ctx.fillStyle = "#38bdf8";

    ctx.fillRect(
        player.x,
        player.y,
        player.width,
        player.height
    );

    ctx.font = "25px Arial";
    ctx.fillText("🧺", player.x + 20, player.y + 5);

}

// Draw stars
function drawStars() {

    stars.forEach((star) => {

        ctx.font = "25px Arial";

        ctx.fillText(
            "⭐",
            star.x - 12,
            star.y + 8
        );

    });

}

// Draw game
function drawGame() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Background
    ctx.fillStyle = "#0f172a";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    // Stars
    drawStars();

    // Player
    drawPlayer();

}

// Move player
function movePlayer(deltaTime) {

    const movement = player.speed * deltaTime / 16.67;

    if (keys.left) {
        player.x -= movement;
    }

    if (keys.right) {
        player.x += movement;
    }

    // Keep player inside canvas
    player.x = Math.max(
        0,
        Math.min(canvas.width - player.width, player.x)
    );

}

// Move stars
function moveStars(deltaTime) {

    stars.forEach((star) => {

        star.y += star.speed * deltaTime / 16.67;

    });

    // Check collisions
    stars = stars.filter((star) => {

        const caught =
            star.y + star.radius >= player.y &&
            star.y - star.radius <= player.y + player.height &&
            star.x >= player.x &&
            star.x <= player.x + player.width;

        if (caught) {

            score++;

            updateScore();

            if (score >= TARGET_SCORE) {
                endGame(true);
            }

            return false;
        }

        // Check missed stars
        if (star.y > canvas.height) {

            missed++;

            updateScore();

            if (missed >= MAX_MISSED) {
                endGame(false);
            }

            return false;
        }

        return true;

    });

}

// Main game loop
function gameLoop(timestamp) {

    if (!gameRunning) return;

    if (!lastTime) lastTime = timestamp;

    const deltaTime = Math.min(timestamp - lastTime, 50);

    lastTime = timestamp;

    // Create stars
    spawnTimer += deltaTime;

    if (spawnTimer >= 1000) {

        createStar();

        spawnTimer = 0;

    }

    movePlayer(deltaTime);

    moveStars(deltaTime);

    drawGame();

    if (gameRunning) {
        animationId = requestAnimationFrame(gameLoop);
    }

}

// Win or lose
function endGame(won) {

    gameRunning = false;
    gameOver = true;

    cancelAnimationFrame(animationId);

    startBtn.textContent = "Start Again";

    message.style.display = "flex";

    if (won) {

        message.innerHTML = `
            <h2>🎉 You Win!</h2>
            <p>You caught ${score} stars!</p>
        `;

    } else {

        message.innerHTML = `
            <h2>😢 Game Over!</h2>
            <p>You caught ${score} stars.</p>
        `;

    }

}

// Restart game
function restartGame() {

    gameRunning = false;

    cancelAnimationFrame(animationId);

    startGame();

}

// Keyboard controls
document.addEventListener("keydown", (event) => {

    if (
        ["ArrowLeft", "ArrowRight", " "].includes(event.key)
    ) {
        event.preventDefault();
    }

    if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
        keys.left = true;
    }

    if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
        keys.right = true;
    }

});

document.addEventListener("keyup", (event) => {

    if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
        keys.left = false;
    }

    if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
        keys.right = false;
    }

});

// Mobile controls
leftBtn.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    keys.left = true;
});

rightBtn.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    keys.right = true;
});

function stopMovement() {
    keys.left = false;
    keys.right = false;
}

[leftBtn, rightBtn].forEach((button) => {

    button.addEventListener("pointerup", stopMovement);
    button.addEventListener("pointerleave", stopMovement);
    button.addEventListener("pointercancel", stopMovement);

});

// Touch and mouse drag controls
canvas.addEventListener("pointermove", (event) => {

    if (!gameRunning) return;

    if (event.buttons === 1 || event.pointerType === "touch") {

        const rect = canvas.getBoundingClientRect();

        const scaleX = canvas.width / rect.width;

        player.x =
            (event.clientX - rect.left) * scaleX -
            player.width / 2;

        player.x = Math.max(
            0,
            Math.min(canvas.width - player.width, player.x)
        );

    }

});

// Buttons
startBtn.addEventListener("click", startGame);

restartBtn.addEventListener("click", restartGame);

// Initial screen
drawGame();
updateScore();
