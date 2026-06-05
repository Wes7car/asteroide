import {
  ASTEROID_MIN_SPEED, ASTEROID_MAX_SPEED, ASTEROID_LEVEL_SCALE,
  ASTEROID_SPLIT_RATIO, ASTEROID_SPLIT_MIN, ASTEROID_SCORE,
} from '../constants.js';

let _level = 1; // referência ao nível atual, atualizada pelo Game

/** @param {number} level nível atual do jogo */
export function setAsteroidLevel(level) { _level = level; }

export class Asteroid {
  /**
   * @param {number} x
   * @param {number} y
   * @param {number} size raio base
   */
  constructor(x, y, size) {
    this.x    = x;
    this.y    = y;
    this.size = size;

    const angle = Math.random() * Math.PI * 2;
    const speed = (ASTEROID_MIN_SPEED + Math.random() * (ASTEROID_MAX_SPEED - ASTEROID_MIN_SPEED))
                  * (1 + _level * ASTEROID_LEVEL_SCALE);
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;

    this.rot      = 0;
    this.rotSpeed = (Math.random() - 0.5) * 0.04;

    this.pts = this.#generateShape(size);
  }

  /** Gera polígono irregular. @param {number} size @returns {{x:number,y:number}[]} */
  #generateShape(size) {
    const n   = 8 + Math.floor(Math.random() * 7); // 8-14 vértices
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = size * (0.65 + Math.random() * 0.35);
      pts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
    }
    return pts;
  }

  /** @param {number} dt */
  update(dt) {
    this.x   += this.vx * dt * 60; // normaliza para 60fps equivalente
    this.y   += this.vy * dt * 60;
    this.rot += this.rotSpeed * dt * 60;
  }

  /**
   * Quebra o asteroide em filhos menores.
   * @returns {Asteroid[]} lista de filhos (vazia se for pequeno demais)
   */
  split() {
    if (this.size <= ASTEROID_SPLIT_MIN) return [];
    return [0, 1].map(() => {
      const child = new Asteroid(
        this.x + (Math.random() - 0.5) * 20,
        this.y + (Math.random() - 0.5) * 20,
        this.size * ASTEROID_SPLIT_RATIO,
      );
      child.vx += this.vx * 0.5;
      child.vy += this.vy * 0.5;
      return child;
    });
  }

  /** Pontuação ao destruir este asteroide. */
  get scoreValue() {
    if (this.size > 35) return ASTEROID_SCORE.large;
    if (this.size > 20) return ASTEROID_SCORE.medium;
    return ASTEROID_SCORE.small;
  }

  /** Raio de colisão. */
  get collisionRadius() { return this.size * 0.75; }

  /** Tier para efeitos visuais. @returns {'large'|'medium'|'small'} */
  get tier() {
    if (this.size > 35) return 'large';
    if (this.size > 20) return 'medium';
    return 'small';
  }
}
