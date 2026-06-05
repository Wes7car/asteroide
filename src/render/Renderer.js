import { W, H } from '../constants.js';
import { StarField }        from './StarField.js';
import { ShipRenderer }     from './ShipRenderer.js';
import { AsteroidRenderer } from './AsteroidRenderer.js';
import { HUDRenderer }      from './HUDRenderer.js';

/**
 * Renderer
 * Orquestra todo o processo de desenho a cada frame.
 * — HiDPI: escala física do canvas por devicePixelRatio
 * — Layout responsivo feito via CSS (sem manipulação de transform no JS)
 */
export class Renderer {
  /** @type {CanvasRenderingContext2D} */
  #ctx;
  #starField = new StarField();
  #dpr       = 1;

  /**
   * @param {HTMLCanvasElement} canvas
   */
  init(canvas) {
    this.#dpr = window.devicePixelRatio || 1;

    // HiDPI: canvas físico multiplicado pelo DPR, tamanho CSS mantido em W×H
    canvas.width  = W * this.#dpr;
    canvas.height = H * this.#dpr;
    canvas.style.width  = W + 'px';
    canvas.style.height = H + 'px';

    this.#ctx = canvas.getContext('2d');
    this.#ctx.scale(this.#dpr, this.#dpr);

    this.#starField.generate();
  }

  /** Regera as estrelas (ao iniciar novo jogo). */
  regenerateStars() {
    this.#starField.generate();
  }

  /**
   * Renderiza um frame completo.
   * @param {import('../Game.js').Game} game
   */
  frame(game) {
    const ctx = this.#ctx;

    // Limpa com rastro leve (efeito de motion blur)
    ctx.fillStyle = 'rgba(0,0,0,0.88)';
    ctx.fillRect(0, 0, W, H);

    // Fundo de estrelas (sempre animado, inclusive no menu/pausa)
    this.#starField.draw(ctx);

    if (game.state !== 'playing') return;

    // Entidades
    AsteroidRenderer.drawAll(ctx, game.asteroids);

    // Balas
    ctx.save();
    game.bullets.forEach(b => {
      ctx.fillStyle   = '#ff0';
      ctx.shadowColor = '#ff0';
      ctx.shadowBlur  = 6;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // Partículas
    ctx.save();
    game.particles.forEach(p => {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle   = p.color;
      ctx.fillRect(p.x - 1, p.y - 1, 2, 2);
    });
    ctx.globalAlpha = 1;
    ctx.restore();

    // Nave
    ShipRenderer.draw(ctx, game.ship, game.ship.invincibleTimer);

    // HUD canvas (barra de escudo)
    HUDRenderer.draw(ctx, game.ship);
  }
}
