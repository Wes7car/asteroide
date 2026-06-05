import { W, H } from '../constants.js';

/**
 * PhysicsSystem
 * Responsável por aplicar wrap de tela em qualquer objeto com {x, y}.
 */
export class PhysicsSystem {
  /**
   * Faz o wrap de posição nos limites do canvas.
   * @param {{ x: number, y: number }} obj
   */
  wrap(obj) {
    if (obj.x < 0)  obj.x += W;
    if (obj.x > W)  obj.x -= W;
    if (obj.y < 0)  obj.y += H;
    if (obj.y > H)  obj.y -= H;
  }

  /**
   * Aplica wrap em todos os itens de um array.
   * @param {Array<{x:number,y:number}>} items
   */
  wrapAll(items) {
    items.forEach(i => this.wrap(i));
  }
}
