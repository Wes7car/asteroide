import { PARTICLE_DECAY, PARTICLE_DRAG } from '../constants.js';

export class Particle {
  constructor() {
    // campos inicializados em reset() pelo ParticleSystem
    this.x     = 0;
    this.y     = 0;
    this.vx    = 0;
    this.vy    = 0;
    this.life  = 0;  // 0..1
    this.color = '#fff';
    this.active = false;
  }

  /**
   * Reinicializa a partícula (usado pelo pool).
   * @param {number} x @param {number} y @param {number} vx @param {number} vy
   * @param {string} color @param {number} life
   */
  reset(x, y, vx, vy, color, life = 1) {
    this.x      = x;
    this.y      = y;
    this.vx     = vx;
    this.vy     = vy;
    this.color  = color;
    this.life   = life;
    this.active = true;
  }

  /** @param {number} dt */
  update(dt) {
    const scale = dt * 60; // normaliza para 60fps equivalente
    this.x   += this.vx * scale;
    this.y   += this.vy * scale;
    this.vx  *= Math.pow(PARTICLE_DRAG, scale);
    this.vy  *= Math.pow(PARTICLE_DRAG, scale);
    this.life -= PARTICLE_DECAY * scale;
    if (this.life <= 0) this.active = false;
  }

  get isDead() { return !this.active; }
}
