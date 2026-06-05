/**
 * ShipRenderer
 * Responsável exclusivamente por desenhar a nave e seus efeitos.
 */
export class ShipRenderer {
  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../entities/Ship.js').Ship} ship
   * @param {number} invincibleTimer para efeito de piscar
   */
  static draw(ctx, ship, invincibleTimer) {
    // pisca enquanto invencível
    if (invincibleTimer > 0 && Math.floor(invincibleTimer * 10) % 2 === 0) return;

    ctx.save();
    ctx.translate(ship.x, ship.y);
    ctx.rotate(ship.angle);

    // ─── Corpo da nave ──────────────────────────────────────────────────────
    ctx.strokeStyle = '#0ff';
    ctx.lineWidth   = 1.5;
    ctx.shadowColor = '#0ff';
    ctx.shadowBlur  = 8;
    ctx.beginPath();
    ctx.moveTo( 18,   0);
    ctx.lineTo(-12, -10);
    ctx.lineTo( -8,   0);
    ctx.lineTo(-12,  10);
    ctx.closePath();
    ctx.stroke();

    // ─── Chama do propulsor ─────────────────────────────────────────────────
    if (ship.thrusting) {
      const flicker = Math.random() * 10;
      ctx.strokeStyle = `hsl(${20 + flicker * 2}, 100%, 60%)`;
      ctx.shadowColor = '#f80';
      ctx.beginPath();
      ctx.moveTo(-8, -4);
      ctx.lineTo(-18 - flicker, 0);
      ctx.lineTo(-8,  4);
      ctx.stroke();
    }

    // ─── Escudo ─────────────────────────────────────────────────────────────
    if (ship.isShielding) {
      ctx.strokeStyle = 'rgba(0,200,255,0.7)';
      ctx.lineWidth   = 2;
      ctx.shadowBlur  = 20;
      ctx.shadowColor = '#0cf';
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }
}
