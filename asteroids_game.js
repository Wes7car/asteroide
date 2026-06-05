const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = 680, H = 480;

let state = 'menu';
let score = 0, hi = 0, level = 1, lives = 3;
let ship, bullets, asteroids, particles, stars;
let keys = {};
let frameId;
let shieldEnergy = 100;
let invincible = 0;

function rnd(min, max) { return Math.random() * (max - min) + min; }
function rndInt(min, max) { return Math.floor(rnd(min, max + 1)); }

function makeStars() {
  stars = [];
  for (let i = 0; i < 120; i++) {
    stars.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(0.5, 1.8), b: rnd(0.3, 1) });
  }
}

function makeShip() {
  ship = {
    x: W / 2, y: H / 2,
    vx: 0, vy: 0,
    angle: -Math.PI / 2,
    thrusting: false,
    shielding: false,
    hyperspace: false
  };
}

function makeAsteroid(x, y, size) {
  const angle = rnd(0, Math.PI * 2);
  const speed = rnd(0.5, 1.8) * (1 + level * 0.1);
  const pts = [];
  const n = rndInt(8, 14);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = size * rnd(0.65, 1.0);
    pts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
  }
  return { x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, size, pts, rot: 0, rotSpeed: rnd(-0.02, 0.02) };
}

function spawnAsteroids() {
  asteroids = [];
  const count = 3 + level;
  for (let i = 0; i < count; i++) {
    let x, y;
    do {
      x = rnd(0, W); y = rnd(0, H);
    } while (Math.hypot(x - W / 2, y - H / 2) < 120);
    asteroids.push(makeAsteroid(x, y, 48));
  }
}

function spawnParticles(x, y, count, color) {
  for (let i = 0; i < count; i++) {
    const a = rnd(0, Math.PI * 2);
    const s = rnd(1, 4);
    particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, color });
  }
}

function startGame() {
  score = 0; level = 1; lives = 3; shieldEnergy = 100; invincible = 0;
  bullets = []; particles = []; makeStars(); makeShip(); spawnAsteroids();
  state = 'play';
  document.getElementById('overlay').style.display = 'none';
  document.getElementById('mobile-controls').style.display = 'flex';
  updateHUD();
  if (frameId) cancelAnimationFrame(frameId);
  loop();
}

function updateHUD() {
  document.getElementById('score-disp').textContent = score;
  document.getElementById('level-disp').textContent = level;
  document.getElementById('hi-disp').textContent = hi;
  const l = document.getElementById('lives-disp');
  l.textContent = '♦'.repeat(Math.max(0, lives));
}

function wrapPos(obj) {
  if (obj.x < 0) obj.x += W;
  if (obj.x > W) obj.x -= W;
  if (obj.y < 0) obj.y += H;
  if (obj.y > H) obj.y -= H;
}

function drawShip() {
  if (invincible > 0 && Math.floor(invincible * 10) % 2 === 0) return;
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  ctx.strokeStyle = '#0ff';
  ctx.lineWidth = 1.5;
  ctx.shadowColor = '#0ff';
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.moveTo(18, 0);
  ctx.lineTo(-12, -10);
  ctx.lineTo(-8, 0);
  ctx.lineTo(-12, 10);
  ctx.closePath();
  ctx.stroke();
  if (ship.thrusting) {
    ctx.strokeStyle = `hsl(${rnd(20, 40)}, 100%, 60%)`;
    ctx.shadowColor = '#f80';
    ctx.beginPath();
    ctx.moveTo(-8, -4);
    ctx.lineTo(-18 - rnd(0, 10), 0);
    ctx.lineTo(-8, 4);
    ctx.stroke();
  }
  if (ship.shielding && shieldEnergy > 0) {
    ctx.strokeStyle = 'rgba(0,200,255,0.7)';
    ctx.lineWidth = 2;
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#0cf';
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawAsteroid(a) {
  ctx.save();
  ctx.translate(a.x, a.y);
  ctx.rotate(a.rot);
  ctx.strokeStyle = '#8af';
  ctx.lineWidth = 1.5;
  ctx.shadowColor = '#48f';
  ctx.shadowBlur = 4;
  ctx.beginPath();
  ctx.moveTo(a.pts[0].x, a.pts[0].y);
  for (let i = 1; i < a.pts.length; i++) ctx.lineTo(a.pts[i].x, a.pts[i].y);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawBullets() {
  ctx.save();
  bullets.forEach(b => {
    ctx.fillStyle = '#ff0';
    ctx.shadowColor = '#ff0';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(b.x, b.y, 2.5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawParticles() {
  particles.forEach(p => {
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - 1, p.y - 1, 2, 2);
  });
  ctx.globalAlpha = 1;
}

function drawStars() {
  stars.forEach(s => {
    ctx.globalAlpha = s.b;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

function drawHUD2() {
  ctx.fillStyle = '#0a1a2a';
  ctx.fillRect(4, 4, 104, 10);
  const sw = Math.min(100, shieldEnergy);
  ctx.fillStyle = shieldEnergy > 50 ? '#0cf' : shieldEnergy > 20 ? '#fa0' : '#f44';
  ctx.fillRect(4, 4, sw, 10);
  ctx.strokeStyle = '#0cf';
  ctx.lineWidth = 0.5;
  ctx.strokeRect(4, 4, 100, 10);
  ctx.fillStyle = '#0cf';
  ctx.font = '9px Courier New';
  ctx.fillText('SHD', 106, 13);
}

function collides(ax, ay, ar, bx, by, br) {
  return Math.hypot(ax - bx, ay - by) < ar + br;
}

function splitAsteroid(a) {
  if (a.size > 20) {
    for (let i = 0; i < 2; i++) {
      const na = makeAsteroid(a.x + rnd(-10, 10), a.y + rnd(-10, 10), a.size * 0.55);
      na.vx += a.vx * 0.5;
      na.vy += a.vy * 0.5;
      asteroids.push(na);
    }
  }
  const pts = a.size > 35 ? 30 : a.size > 20 ? 15 : 8;
  const col = a.size > 35 ? '#48f' : a.size > 20 ? '#8af' : '#acf';
  spawnParticles(a.x, a.y, pts, col);
  const pts2 = a.size > 35 ? 3 : a.size > 20 ? 2 : 1;
  score += pts2 * 10;
  if (score > hi) hi = score;
  updateHUD();
}

let shootCooldown = 0;
function tryShoot() {
  if (shootCooldown > 0 || bullets.length >= 5) return;
  bullets.push({
    x: ship.x + Math.cos(ship.angle) * 20,
    y: ship.y + Math.sin(ship.angle) * 20,
    vx: Math.cos(ship.angle) * 9 + ship.vx,
    vy: Math.sin(ship.angle) * 9 + ship.vy,
    life: 55
  });
  shootCooldown = 8;
}

function loop() {
  frameId = requestAnimationFrame(loop);
  ctx.fillStyle = 'rgba(0,0,0,0.88)';
  ctx.fillRect(0, 0, W, H);
  drawStars();
  if (state !== 'play') return;

  const turnSpd = 0.065;
  if (keys['ArrowLeft'] || keys['KeyA']) ship.angle -= turnSpd;
  if (keys['ArrowRight'] || keys['KeyD']) ship.angle += turnSpd;
  ship.thrusting = keys['ArrowUp'] || keys['KeyW'];
  if (ship.thrusting) {
    ship.vx += Math.cos(ship.angle) * 0.18;
    ship.vy += Math.sin(ship.angle) * 0.18;
    const maxV = 6;
    const spd = Math.hypot(ship.vx, ship.vy);
    if (spd > maxV) { ship.vx *= maxV / spd; ship.vy *= maxV / spd; }
  }
  ship.vx *= 0.99; ship.vy *= 0.99;
  ship.x += ship.vx; ship.y += ship.vy;
  wrapPos(ship);

  ship.shielding = keys['KeyS'] && shieldEnergy > 0;
  if (ship.shielding) { shieldEnergy = Math.max(0, shieldEnergy - 0.25); }
  else if (shieldEnergy < 100) shieldEnergy = Math.min(100, shieldEnergy + 0.05);

  if (keys['Space']) tryShoot();
  if (shootCooldown > 0) shootCooldown--;
  if (invincible > 0) invincible -= 0.016;

  bullets = bullets.filter(b => b.life > 0);
  bullets.forEach(b => { b.x += b.vx; b.y += b.vy; b.life--; wrapPos(b); });

  asteroids.forEach(a => { a.x += a.vx; a.y += a.vy; a.rot += a.rotSpeed; wrapPos(a); });

  particles = particles.filter(p => p.life > 0.01);
  particles.forEach(p => { p.x += p.vx; p.y += p.vy; p.vx *= 0.97; p.vy *= 0.97; p.life -= 0.025; });

  const toRemove = new Set();
  const bulletsToRemove = new Set();
  bullets.forEach((b, bi) => {
    asteroids.forEach((a, ai) => {
      if (toRemove.has(ai)) return;
      if (collides(b.x, b.y, 3, a.x, a.y, a.size * 0.75)) {
        toRemove.add(ai); bulletsToRemove.add(bi);
        splitAsteroid(a);
      }
    });
  });
  asteroids = asteroids.filter((_, i) => !toRemove.has(i));
  bullets = bullets.filter((_, i) => !bulletsToRemove.has(i));

  if (invincible <= 0) {
    const shieldActive = ship.shielding && shieldEnergy > 0;
    for (let i = asteroids.length - 1; i >= 0; i--) {
      const a = asteroids[i];
      if (collides(ship.x, ship.y, shieldActive ? 24 : 14, a.x, a.y, a.size * 0.75)) {
        if (shieldActive) {
          spawnParticles(a.x, a.y, 12, '#0cf');
          splitAsteroid(a);
          asteroids.splice(i, 1);
          shieldEnergy = Math.max(0, shieldEnergy - 30);
        } else {
          lives--;
          updateHUD();
          spawnParticles(ship.x, ship.y, 40, '#f80');
          invincible = 3;
          ship.vx = 0; ship.vy = 0;
          ship.x = W / 2; ship.y = H / 2;
          shieldEnergy = 50;
          if (lives <= 0) { gameOver(); return; }
        }
        break;
      }
    }
  }

  if (asteroids.length === 0) {
    level++;
    spawnAsteroids();
    updateHUD();
  }

  drawAsteroid && asteroids.forEach(drawAsteroid);
  drawBullets();
  drawParticles();
  drawShip();
  drawHUD2();
}

function gameOver() {
  state = 'over';
  if (score > hi) hi = score;
  const ov = document.getElementById('overlay');
  ov.innerHTML = `
  <h1 style="color:#f44;text-shadow:0 0 20px #f44">GAME OVER</h1>
  <p style="font-size:20px;margin:12px 0;color:#fff">SCORE: ${score}</p>
  <p>RECORDE: ${hi}</p>
  <p>NÍVEL ALCANÇADO: ${level}</p>
  <button class="start-btn" id="startBtn" style="margin-top:20px">[ JOGAR NOVAMENTE ]</button>`;
  ov.style.display = 'flex';
  document.getElementById('mobile-controls').style.display = 'none';
  document.getElementById('startBtn').addEventListener('click', startGame);
  updateHUD();
}

document.addEventListener('keydown', e => {
  keys[e.code] = true;
  if (e.code === 'Space') e.preventDefault();
  if (e.code === 'KeyH' && state === 'play') {
    ship.x = rnd(50, W - 50); ship.y = rnd(50, H - 50);
    ship.vx = 0; ship.vy = 0; invincible = 1.5;
  }
});
document.addEventListener('keyup', e => { keys[e.code] = false; });

function holdBtn(id, code) {
  const btn = document.getElementById(id);
  if (!btn) return;
  btn.addEventListener('touchstart', e => { e.preventDefault(); keys[code] = true; }, { passive: false });
  btn.addEventListener('touchend', e => { e.preventDefault(); keys[code] = false; });
  btn.addEventListener('mousedown', () => keys[code] = true);
  btn.addEventListener('mouseup', () => keys[code] = false);
}
holdBtn('btnLeft', 'ArrowLeft');
holdBtn('btnRight', 'ArrowRight');
holdBtn('btnThrust', 'ArrowUp');
holdBtn('btnFire', 'Space');

document.getElementById('startBtn').addEventListener('click', startGame);

makeStars();
loop();

if (window.innerWidth < 720) {
  document.getElementById('mobile-controls').style.display = 'flex';
}
