const c = document.getElementById('game');
const ctx = c.getContext('2d');
const startBtn = document.getElementById('startBtn');
const title = document.getElementById('title');

let player = { x: 250, y: 200, size: 20, speed: 3 };
let enemy = { x: 0, y: 0, size: 20, speed:0.1};

let sacrifice = { x: 120, y: 300, size: 22, collected: false };
let showSacrificeMsg = false;
let sacrificeBonus = 0;

let keys = {};
let alive = true;
let startTime = 0;
let gameStarted = false;

startBtn.onclick = function() {
  startBtn.style.display = "none";
  c.style.display = "block";
  title.style.display = "none";
  resetGame();
  gameLoop();
};

document.addEventListener('keydown', e => keys[e.key] = true);
document.addEventListener('keyup', e => keys[e.key] = false);

function resetGame() {
  player.x = 250; player.y = 200; player.speed = 5;
  enemy.x = 0; enemy.y = 0; enemy.speed = 4;
  sacrifice.collected = false;
  showSacrificeMsg = false;
  alive = true; sacrificeBonus = 0;
  startTime = Date.now();
  gameStarted = true;
}

function movePlayer() {
  if (keys['ArrowUp']) player.y -= player.speed;
  if (keys['ArrowDown']) player.y += player.speed;
  if (keys['ArrowLeft']) player.x -= player.speed;
  if (keys['ArrowRight']) player.x += player.speed;
  player.x = Math.max(0, Math.min(500 - player.size, player.x));
  player.y = Math.max(0, Math.min(400 - player.size, player.y));
}

function moveEnemy() {
  if (player.x < enemy.x) enemy.x -= enemy.speed;
  if (player.x > enemy.x) enemy.x += enemy.speed;
  if (player.y < enemy.y) enemy.y -= enemy.speed;
  if (player.y > enemy.y) enemy.y += enemy.speed;
}

function collide() {
  return Math.abs(player.x - enemy.x) < player.size &&
         Math.abs(player.y - enemy.y) < player.size;
}

function grabSacrifice() {
  if (!sacrifice.collected &&
      Math.abs(player.x - sacrifice.x) < player.size &&
      Math.abs(player.y - sacrifice.y) < player.size) {
    player.speed -= 2;           // Sacrifice: lose speed
    sacrificeBonus += 7;         // Bonus: gain survival time
    sacrifice.collected = true;
    showSacrificeMsg = true;
    setTimeout(() => showSacrificeMsg = false, 2000);
  }
}

function draw() {
  ctx.clearRect(0, 0, 500, 400);
  ctx.fillStyle = 'lime';
  ctx.fillRect(player.x, player.y, player.size, player.size);
  ctx.fillStyle = 'red';
  ctx.fillRect(enemy.x, enemy.y, enemy.size, enemy.size);

  // Draw the sacrifice token if not collected
  if (!sacrifice.collected) {
    ctx.fillStyle = 'purple';
    ctx.fillRect(sacrifice.x, sacrifice.y, sacrifice.size, sacrifice.size);
    ctx.font = '16px Arial';
    ctx.fillStyle = '#fff';
    ctx.fillText('Sacrifice', sacrifice.x, sacrifice.y - 8);
  }

  // Show time with sacrifice bonus added
  let displayedTime = (Date.now() - startTime) / 1000 + sacrificeBonus;
  ctx.fillStyle = '#fff';
  ctx.font = '20px sans-serif';
  ctx.fillText('Time: ' + displayedTime.toFixed(1) + 's', 10, 30);

  // Show sacrifice message if triggered
  if (showSacrificeMsg) {
    ctx.font = '20px Arial';
    ctx.fillStyle = '#fff';
    ctx.fillText('Sacrifice made! Speed reduced but bonus achieved.', 60, 380);
  }
}

function gameLoop() {
  if (!alive) {
    let displayedTime = (Date.now() - startTime) / 1000 + sacrificeBonus;
    ctx.font = '30px sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText('Game Over!', 180, 200);
    ctx.font = '20px sans-serif';
    ctx.fillText('You survived: ' + displayedTime.toFixed(1) + ' seconds', 120, 240);
    startBtn.textContent = 'Restart Game';
    startBtn.style.display = 'block';
    title.style.display = "block";
    gameStarted = false;
    return;
  }
  movePlayer();
  grabSacrifice();
  moveEnemy();
  draw();
  if (collide()) alive = false;
  if (gameStarted) requestAnimationFrame(gameLoop);
}
