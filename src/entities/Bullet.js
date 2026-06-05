import { BULLET_LIFE, W, H } from '../constants.js';

export class Bullet {
  /**
   * @param {number} x
   * @param {number} y
   * @param {number} vx
   * @param {number} vy
   */
  constructor(x, y, vx, vy) {
    this.x    = x;
    this.y    = y;
    this.vx   = vx;
    this.vy   = vy;
    this.life = BULLET_LIFE;
  }

  /** @param {number} dt */
  update(dt) {
    this.x += this.vx;
    this.y += this.vy;
    this.life -= dt * 60; // BULLET_LIFE está em frames a 60fps → converter para segundos

    // wrap
    if (this.x < 0)  this.x += W;
    if (this.x > W)  this.x -= W;
    if (this.y < 0)  this.y += H;
    if (this.y > H)  this.y -= H;
  }

  get isExpired() { return this.life <= 0; }
  get radius()    { return 3; }
}
