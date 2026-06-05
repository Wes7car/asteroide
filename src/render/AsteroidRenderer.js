/**
 * AsteroidRenderer
 * Desenha asteroides com cor baseada no tier.
 */
export class AsteroidRenderer {
  static #COLORS = {
    large:  { stroke: '#8af', shadow: '#48f' },
    medium: { stroke: '#8af', shadow: '#48f' },
    small:  { stroke: '#acf', shadow: '#68f' },
  };

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../entities/Asteroid.js').Asteroid} asteroid
   */
  static draw(ctx, asteroid) {
    const { stroke, shadow } = AsteroidRenderer.#COLORS[asteroid.tier];

    ctx.save();
    ctx.translate(asteroid.x, asteroid.y);
    ctx.rotate(asteroid.rot);

    ctx.strokeStyle = stroke;
    ctx.lineWidth   = 1.5;
    ctx.shadowColor = shadow;
    ctx.shadowBlur  = 4;

    ctx.beginPath();
    ctx.moveTo(asteroid.pts[0].x, asteroid.pts[0].y);
    for (let i = 1; i < asteroid.pts.length; i++) {
      ctx.lineTo(asteroid.pts[i].x, asteroid.pts[i].y);
    }
    ctx.closePath();
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Desenha todos os asteroides de um array.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../entities/Asteroid.js').Asteroid[]} asteroids
   */
  static drawAll(ctx, asteroids) {
    asteroids.forEach(a => AsteroidRenderer.draw(ctx, a));
  }
}
