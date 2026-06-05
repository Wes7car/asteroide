import { W, H, STAR_COUNT } from '../constants.js';

/**
 * StarField
 * Camada de fundo estática. Gerada uma vez por jogo.
 */
export class StarField {
  /** @type {{ x:number, y:number, r:number, b:number }[]} */
  #stars = [];

  generate() {
    this.#stars = [];
    for (let i = 0; i < STAR_COUNT; i++) {
      this.#stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 0.5 + Math.random() * 1.3,
        b: 0.3 + Math.random() * 0.7,
      });
    }
  }

  /** @param {CanvasRenderingContext2D} ctx */
  draw(ctx) {
    this.#stars.forEach(s => {
      ctx.globalAlpha = s.b;
      ctx.fillStyle   = '#fff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }
}
