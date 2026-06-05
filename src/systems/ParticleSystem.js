import { PARTICLE_POOL_SIZE } from '../constants.js';
import { Particle } from '../entities/Particle.js';

/**
 * ParticleSystem com object pool.
 * Evita criação/destruição constante de objetos, reduzindo pressão no GC.
 */
export class ParticleSystem {
  /** @type {Particle[]} */
  #pool = [];

  constructor() {
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      this.#pool.push(new Particle());
    }
  }

  /**
   * Emite um burst de partículas.
   * @param {number} x @param {number} y
   * @param {number} count quantidade
   * @param {string} color cor CSS
   * @param {{ minSpeed?: number, maxSpeed?: number }} [opts]
   */
  emit(x, y, count, color, { minSpeed = 1, maxSpeed = 4 } = {}) {
    let spawned = 0;
    for (const p of this.#pool) {
      if (spawned >= count) break;
      if (!p.active) {
        const angle = Math.random() * Math.PI * 2;
        const speed = minSpeed + Math.random() * (maxSpeed - minSpeed);
        p.reset(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, color);
        spawned++;
      }
    }
  }

  /** @param {number} dt */
  update(dt) {
    for (const p of this.#pool) {
      if (p.active) p.update(dt);
    }
  }

  /** Retorna apenas as partículas ativas (para render). */
  get active() {
    return this.#pool.filter(p => p.active);
  }

  /** Reseta todas as partículas (ao reiniciar o jogo). */
  reset() {
    for (const p of this.#pool) p.active = false;
  }
}
