// ─── Canvas ───────────────────────────────────────────────────────────────────
export const W = 680;
export const H = 480;

// ─── Ship ─────────────────────────────────────────────────────────────────────
export const SHIP_TURN_SPEED      = 0.065;
export const SHIP_THRUST          = 0.18;
export const SHIP_MAX_SPEED       = 6;
export const SHIP_DRAG            = 0.99;
export const SHIP_RADIUS          = 14;
export const SHIP_INVINCIBLE_TIME = 3;     // segundos após respawn
export const MAX_LIVES            = 5;     // máximo de vidas acumuláveis
export const EXTRA_LIFE_THRESHOLD = 10000; // pontos para ganhar vida extra

// ─── Shield ───────────────────────────────────────────────────────────────────
export const SHIELD_MAX        = 100;
export const SHIELD_DRAIN      = 0.25;     // por segundo
export const SHIELD_REGEN      = 0.05;     // por segundo
export const SHIELD_RADIUS     = 24;
export const SHIELD_HIT_COST   = 30;
export const SHIELD_RESPAWN    = 50;       // energia ao respawnar

// ─── Bullets ──────────────────────────────────────────────────────────────────
export const MAX_BULLETS       = 5;
export const BULLET_SPEED      = 9;
export const BULLET_LIFE       = 55;       // frames a 60fps
export const SHOOT_COOLDOWN    = 8;        // frames

// ─── Asteroids ────────────────────────────────────────────────────────────────
export const ASTEROID_LARGE_SIZE  = 48;
export const ASTEROID_SPLIT_RATIO = 0.55;
export const ASTEROID_SPLIT_MIN   = 20;
export const ASTEROID_MIN_SPEED   = 0.5;
export const ASTEROID_MAX_SPEED   = 1.8;
export const ASTEROID_LEVEL_SCALE = 0.1;
export const ASTEROID_BASE_COUNT  = 3;
export const ASTEROID_SAFE_RADIUS = 120;
export const ASTEROID_SCORE = {
  large:  30,
  medium: 20,
  small:  10,
};

// ─── Saucer ───────────────────────────────────────────────────────────────────
export const SAUCER_TYPES = {
  large: {
    radius:        40,
    speed:         1.5,
    fireInterval:  2.5,    // segundos entre tiros
    dirInterval:   3,      // segundos entre mudança de direção
    aimOffset:     Math.PI * 2, // tiro completamente aleatório
    score:         200,
    color:         '#8af',
    spawnLevel:    3,
    spawnChance:   0.008,  // probabilidade por segundo
    lifetime:      15,
  },
  small: {
    radius:        20,
    speed:         2.8,
    fireInterval:  2,
    dirInterval:   1.5,
    aimOffset:     Math.PI / 12, // ±15° de imprecisão
    score:         1000,
    color:         '#f44',
    spawnLevel:    5,
    spawnChance:   0.005,
    lifetime:      15,
  },
};

// ─── Power-Ups ────────────────────────────────────────────────────────────────
export const POWERUP_DROP_CHANCE = 0.25; // 25% ao destruir asteroide large

/**
 * Registry de power-ups.
 * Para adicionar um novo tipo no futuro, basta inserir uma entrada aqui.
 * O restante do código (PowerUp.js, Game.js) não precisa ser alterado.
 */
export const POWER_UP_REGISTRY = {
  double_shot: {
    duration: 8,      // segundos de efeito (null = instantâneo)
    color:    '#ff0',
    label:    'TIRO DUPLO',
    icon:     '⚡',
  },
  shield_boost: {
    duration: null,   // efeito instantâneo
    color:    '#0cf',
    label:    'ESCUDO',
    icon:     '◉',
  },
  extra_life: {
    duration: null,
    color:    '#f0f',
    label:    'VIDA EXTRA',
    icon:     '♦',
  },
  // ── Fase 3+ — descomente e implemente quando quiser expandir ──────────────
  // homing_missile: { duration: 15, color: '#f80', label: 'MÍSSIL',     icon: '🚀' },
  // speed_boost:    { duration: 6,  color: '#0f0', label: 'VELOCIDADE', icon: '▲'  },
};

export const POWERUP_EXPIRY    = 10;   // segundos até o power-up sumir do canvas

// ─── Particles ────────────────────────────────────────────────────────────────
export const PARTICLE_POOL_SIZE   = 500;
export const PARTICLE_DECAY       = 0.025;
export const PARTICLE_DRAG        = 0.97;

// ─── Stars ────────────────────────────────────────────────────────────────────
export const STAR_COUNT = 120;

// ─── Hyperspace ───────────────────────────────────────────────────────────────
export const HYPERSPACE_MARGIN     = 50;
export const HYPERSPACE_INVINCIBLE = 1.5;

// ─── Colisão ──────────────────────────────────────────────────────────────────
/**
 * USE_SAT — habilita colisão SAT (Separating Axis Theorem) para asteroides.
 * Fase 1-2: false (circular, rápida)
 * Fase 3 opcional: mudar para true para colisão precisa com os polígonos
 */
export const USE_SAT = false;

// ─── Game states ──────────────────────────────────────────────────────────────
export const STATE = Object.freeze({
  MENU:      'menu',
  PLAYING:   'playing',
  PAUSED:    'paused',
  GAME_OVER: 'game_over',
});
