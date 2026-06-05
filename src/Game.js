import { STATE, W, H, ASTEROID_BASE_COUNT, ASTEROID_LARGE_SIZE, MAX_LIVES, EXTRA_LIFE_THRESHOLD } from './constants.js';
import { Ship }             from './entities/Ship.js';
import { Asteroid, setAsteroidLevel } from './entities/Asteroid.js';
import { InputSystem }      from './systems/InputSystem.js';
import { PhysicsSystem }    from './systems/PhysicsSystem.js';
import { CollisionSystem }  from './systems/CollisionSystem.js';
import { ParticleSystem }   from './systems/ParticleSystem.js';
import { Renderer }         from './render/Renderer.js';
import { OverlayManager }   from './ui/OverlayManager.js';
import { HUDElement }       from './ui/HUDElement.js';
import { AudioManager }     from './audio/AudioManager.js';
import { ScoreStore }       from './storage/ScoreStore.js';

/**
 * Game
 * Máquina de estados central. Orquestra todos os sistemas.
 */
export class Game {
  // ─── Sistemas ───────────────────────────────────────────────────────────────
  #input      = new InputSystem();
  #physics    = new PhysicsSystem();
  #collision  = new CollisionSystem();
  #particles  = new ParticleSystem();
  #renderer   = new Renderer();
  #overlay    = new OverlayManager();
  #hud        = new HUDElement();
  #audio      = new AudioManager();
  #store      = new ScoreStore();

  // ─── Estado do jogo ─────────────────────────────────────────────────────────
  #state      = STATE.MENU;
  #score      = 0;
  #hi         = 0;
  #level      = 1;
  #lives      = 3;
  #lastExtraLifeThreshold = 0; // controla vida extra por pontuação

  // ─── Entidades ──────────────────────────────────────────────────────────────
  /** @type {Ship} */       #ship;
  /** @type {import('./entities/Bullet.js').Bullet[]} */ #bullets = [];
  /** @type {Asteroid[]} */ #asteroids = [];

  #frameId       = 0;
  #lastTime      = -1;
  #wasThrusting  = false; // rastreia estado anterior para trigger de som

  // ─── Getters públicos (usados pelo Renderer) ─────────────────────────────
  get state()      { return this.#state; }
  get ship()       { return this.#ship; }
  get bullets()    { return this.#bullets; }
  get asteroids()  { return this.#asteroids; }
  get particles()  { return this.#particles.active; }

  // ─── Inicialização ──────────────────────────────────────────────────────────

  /**
   * @param {HTMLCanvasElement} canvas
   * @param {HTMLElement} overlayEl
   */
  init(canvas, overlayEl) {
    this.#renderer.init(canvas);
    this.#hud.init();
    this.#overlay.init(overlayEl);
    this.#input.init();

    this.#bindMobileButtons();

    // Carrega hi-score persistido
    this.#hi = this.#store.getHi();

    // Menu inicial
    this.#overlay.showMenu();
    this.#overlay.onButton(() => this.start());

    // Loop começa imediatamente (anima o fundo no menu)
    this.#loop(0);
  }

  // ─── Transições de estado ───────────────────────────────────────────────────

  start() {
    // Inicializa áudio após interação do usuário (necessário pelos browsers)
    this.#audio.init();

    this.#score  = 0;
    this.#level  = 1;
    this.#lives  = 3;
    this.#bullets  = [];
    this.#wasThrusting = false;
    this.#lastExtraLifeThreshold = 0;
    this.#particles.reset();

    setAsteroidLevel(this.#level);
    this.#ship = new Ship();
    this.#spawnAsteroids();
    this.#renderer.regenerateStars();

    this.#overlay.hide();
    this.#showMobileControls(true);
    this.#updateHUD();

    this.#state = STATE.PLAYING;
  }

  pause() {
    if (this.#state !== STATE.PLAYING) return;
    this.#audio.setThrust(false); // para o som de thrust ao pausar
    this.#wasThrusting = false;
    this.#state = STATE.PAUSED;
    this.#overlay.showPause();
    this.#overlay.onButton(() => this.resume());
  }

  resume() {
    if (this.#state !== STATE.PAUSED) return;
    this.#state = STATE.PLAYING;
    this.#overlay.hide();
  }

  #gameOver() {
    this.#state = STATE.GAME_OVER;
    this.#audio.setThrust(false);
    this.#audio.playGameOver();
    this.#showMobileControls(false);

    // Salva score (assíncrono — não bloqueia o game over)
    this.#store.saveToLeaderboard({ name: 'AAA', score: this.#score, level: this.#level })
      .then(() => {
        this.#hi = this.#store.getHi();
        this.#updateHUD();
      });

    // Mostra game over imediatamente com os dados locais
    this.#hi = Math.max(this.#hi, this.#score);
    this.#updateHUD();

    // Busca leaderboard (com fallback local) e exibe
    this.#store.getOnlineLeaderboard().then(board => {
      this.#overlay.showGameOver({
        score:      this.#score,
        hi:         this.#hi,
        level:      this.#level,
        topEntries: board.slice(0, 3),
      });
      this.#overlay.onButton(() => this.start());
    });
  }

  // ─── Game loop ──────────────────────────────────────────────────────────────

  /** @param {number} timestamp */
  #loop = (timestamp) => {
    this.#frameId = requestAnimationFrame(this.#loop);

    if (this.#lastTime < 0) { this.#lastTime = timestamp; }
    const dt = Math.min((timestamp - this.#lastTime) / 1000, 0.05);
    this.#lastTime = timestamp;

    this.#input.update();

    if (this.#state === STATE.PLAYING) {
      this.#update(dt);
    }

    // Pausa (fora do bloco PLAYING para capturar o input)
    if (this.#state === STATE.PLAYING && this.#input.isPressed('pause')) {
      this.pause();
    } else if (this.#state === STATE.PAUSED && this.#input.isPressed('pause')) {
      this.resume();
    }

    // Mute (funciona em qualquer estado)
    if (this.#input.isPressed('mute')) {
      this.#audio.setMuted(!this.#audio.isMuted);
    }

    this.#renderer.frame(this);
  };

  // ─── Update ─────────────────────────────────────────────────────────────────

  /** @param {number} dt segundos */
  #update(dt) {
    // Nave
    this.#ship.update(dt, this.#input);

    // Hyperspace
    if (this.#input.isPressed('hyperspace')) {
      this.#ship.hyperspace();
    }

    // Tiro
    if (this.#input.isDown('fire')) {
      const bullet = this.#ship.shoot(this.#bullets);
      if (bullet) {
        this.#bullets.push(bullet);
        this.#audio.playShoot();
      }
    }

    // Thrust — dispara setThrust apenas quando o estado muda (não por frame)
    if (this.#ship.thrusting !== this.#wasThrusting) {
      this.#audio.setThrust(this.#ship.thrusting);
      this.#wasThrusting = this.#ship.thrusting;
    }

    // Wrap de posição
    this.#physics.wrap(this.#ship);

    // Balas
    this.#bullets.forEach(b => b.update(dt));
    this.#bullets = this.#bullets.filter(b => !b.isExpired);

    // Asteroides
    this.#asteroids.forEach(a => {
      a.update(dt);
      this.#physics.wrap(a);
    });

    // Partículas
    this.#particles.update(dt);

    // ── Colisões: balas × asteroides ──────────────────────────────────────
    const bulletHits      = this.#collision.checkBulletsVsAsteroids(this.#bullets, this.#asteroids);
    const removeBullets   = new Set(bulletHits.map(h => h.bulletIndex));
    const removeAsteroids = new Set(bulletHits.map(h => h.asteroidIndex));

    bulletHits.forEach(({ asteroidIndex }) => {
      this.#destroyAsteroid(this.#asteroids[asteroidIndex]);
    });

    this.#bullets    = this.#bullets.filter((_, i) => !removeBullets.has(i));
    this.#asteroids  = this.#asteroids.filter((_, i) => !removeAsteroids.has(i));

    // ── Colisão: nave × asteroides ────────────────────────────────────────
    if (!this.#ship.isInvincible) {
      const hitIdx = this.#collision.checkShipVsAsteroids(this.#ship, this.#asteroids);
      if (hitIdx !== -1) {
        const a = this.#asteroids[hitIdx];
        if (this.#ship.isShielding) {
          // Escudo absorve: remove o asteroide ANTES do split para não corromper índices
          this.#asteroids.splice(hitIdx, 1);
          this.#destroyAsteroid(a);
          this.#ship.shieldAbsorb();
          this.#audio.playShield();
        } else {
          this.#lives--;
          this.#particles.emit(this.#ship.x, this.#ship.y, 40, '#f80');
          this.#audio.playExplosion('large');
          this.#updateHUD();
          if (this.#lives <= 0) {
            this.#gameOver();
            return;
          }
          this.#ship.respawn();
        }
      }
    }

    // ── Vida extra por pontuação ──────────────────────────────────────────
    const nextThreshold = (Math.floor(this.#lastExtraLifeThreshold / EXTRA_LIFE_THRESHOLD) + 1) * EXTRA_LIFE_THRESHOLD;
    if (this.#score >= nextThreshold && this.#lives < MAX_LIVES) {
      this.#lives++;
      this.#lastExtraLifeThreshold = nextThreshold;
      this.#audio.playLevelUp();
      this.#updateHUD();
    }

    // ── Próximo nível ─────────────────────────────────────────────────────
    if (this.#asteroids.length === 0) {
      this.#level++;
      setAsteroidLevel(this.#level);
      this.#spawnAsteroids();
      this.#audio.playLevelUp();
      this.#updateHUD();
    }
  }

  // ─── Helpers ────────────────────────────────────────────────────────────────

  #spawnAsteroids() {
    this.#asteroids = [];
    const count = ASTEROID_BASE_COUNT + this.#level;
    for (let i = 0; i < count; i++) {
      let x, y;
      do {
        x = Math.random() * W;
        y = Math.random() * H;
      } while (Math.hypot(x - W / 2, y - H / 2) < 120);
      this.#asteroids.push(new Asteroid(x, y, ASTEROID_LARGE_SIZE));
    }
  }

  /** @param {Asteroid} a */
  #destroyAsteroid(a) {
    const children = a.split();
    this.#asteroids.push(...children);

    const colors = { large: '#48f', medium: '#8af', small: '#acf' };
    const counts = { large: 30,    medium: 15,      small: 8 };
    this.#particles.emit(a.x, a.y, counts[a.tier], colors[a.tier]);

    this.#score += a.scoreValue;
    if (this.#score > this.#hi) this.#hi = this.#score;

    this.#audio.playExplosion(a.tier);
    this.#updateHUD();
  }

  #updateHUD() {
    this.#hud.update({
      score: this.#score,
      level: this.#level,
      lives: this.#lives,
      hi:    this.#hi,
    });
  }

  #bindMobileButtons() {
    const map = [
      ['btnLeft',       'left'],
      ['btnRight',      'right'],
      ['btnThrust',     'thrust'],
      ['btnFire',       'fire'],
      ['btnShield',     'shield'],
      ['btnHyperspace', 'hyperspace'],
    ];
    map.forEach(([id, action]) => {
      const el = document.getElementById(id);
      if (el) this.#input.bindElement(el, action);
    });
  }

  /** @param {boolean} visible */
  #showMobileControls(visible) {
    const el = document.getElementById('mobile-controls');
    if (el) el.style.display = visible ? 'flex' : 'none';
  }
}
