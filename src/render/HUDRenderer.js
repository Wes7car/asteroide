/**
 * HUDRenderer
 * Desenha elementos de HUD diretamente no canvas (barra de escudo).
 */
export class HUDRenderer {
  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {{ shieldEnergy: number }} ship
   */
  static draw(ctx, ship) {
    const energy = ship.shieldEnergy;

    // fundo da barra
    ctx.fillStyle = '#0a1a2a';
    ctx.fillRect(4, 4, 104, 10);

    // barra de energia
    const barColor = energy > 50 ? '#0cf' : energy > 20 ? '#fa0' : '#f44';
    ctx.fillStyle  = barColor;
    ctx.fillRect(4, 4, Math.min(100, energy), 10);

    // borda
    ctx.strokeStyle = '#0cf';
    ctx.lineWidth   = 0.5;
    ctx.strokeRect(4, 4, 100, 10);

    // label
    ctx.fillStyle = '#0cf';
    ctx.font      = '9px Courier New';
    ctx.fillText('SHD', 106, 13);
  }
}
