import {
  W, H,
  SHIP_TURN_SPEED, SHIP_THRUST, SHIP_MAX_SPEED, SHIP_DRAG,
  SHIP_RADIUS, SHIP_INVINCIBLE_TIME,
  SHIELD_MAX, SHIELD_DRAIN, SHIELD_REGEN, SHIELD_HIT_COST, SHIELD_RESPAWN,
  BULLET_SPEED, MAX_BULLETS, SHOOT_COOLDOWN,
  HYPERSPACE_MARGIN, HYPERSPACE_INVINCIBLE,
} from '../constants.js';
import { Bullet } from './Bullet.js';

export class Ship {
  /** @param {number} x @param {number} y */
  constructor(x = W / 2, y = H / 2) {
    this.x      = x;
    this.y      = y;
    this.vx     = 0;
    this.vy     = 0;
    this.angle  = -Math.PI / 2;

    this.shieldEnergy    = SHIELD_MAX;
    this.invincibleTimer = 0;
    this.shootCooldown   = 0;

    // flags de estado (preenchidas pelo InputSystem a cada frame)
    this.thrusting = false;
    this.shielding = false;
  }

  /** @param {number} dt segundos @param {import('../systems/InputSystem.js').InputSystem} input */
  update(dt, input) {
    const scale = dt * 60; // normaliza para 60fps equivalente

    // Rotação (frame-rate independent)
    if (input.isDown('left'))  this.angle -= SHIP_TURN_SPEED * scale;
    if (input.isDown('right')) this.angle += SHIP_TURN_SPEED * scale;

    // Propulsão (frame-rate independent)
    this.thrusting = input.isDown('thrust');
    if (this.thrusting) {
      this.vx += Math.cos(this.angle) * SHIP_THRUST * scale;
      this.vy += Math.sin(this.angle) * SHIP_THRUST * scale;
      const spd = Math.hypot(this.vx, this.vy);
      if (spd > SHIP_MAX_SPEED) {
        this.vx *= SHIP_MAX_SPEED / spd;
        this.vy *= SHIP_MAX_SPEED / spd;
      }
    }

    // Fricção frame-rate independent: Math.pow(drag, scale) mantém comportamento igual em qualquer Hz
    const drag = Math.pow(SHIP_DRAG, scale);
    this.vx *= drag;
    this.vy *= drag;

    // Movimento
    this.x += this.vx * scale;
    this.y += this.vy * scale;

    // Escudo
    this.shielding = input.isDown('shield') && this.shieldEnergy > 0;
    if (this.shielding) {
      this.shieldEnergy = Math.max(0, this.shieldEnergy - SHIELD_DRAIN);
    } else if (this.shieldEnergy < SHIELD_MAX) {
      this.shieldEnergy = Math.min(SHIELD_MAX, this.shieldEnergy + SHIELD_REGEN);
    }

    // Cooldowns (em segundos, subtraindo dt)
    if (this.shootCooldown > 0)   this.shootCooldown = Math.max(0, this.shootCooldown - dt);
    if (this.invincibleTimer > 0) this.invincibleTimer = Math.max(0, this.invincibleTimer - dt);
  }

  /**
   * Tenta criar um projétil. Retorna Bullet ou null.
   * @param {Bullet[]} bullets lista atual (para checar limite)
   * @returns {Bullet|null}
   */
  shoot(bullets) {
    if (this.shootCooldown > 0 || bullets.length >= MAX_BULLETS) return null;
    this.shootCooldown = SHOOT_COOLDOWN / 60; // converter frames → segundos (cooldown ~133ms)
    return new Bullet(
      this.x + Math.cos(this.angle) * 20,
      this.y + Math.sin(this.angle) * 20,
      Math.cos(this.angle) * BULLET_SPEED + this.vx,
      Math.sin(this.angle) * BULLET_SPEED + this.vy,
    );
  }

  /** Teleporta para posição aleatória (hyperspace). */
  hyperspace() {
    this.x  = Math.random() * (W - HYPERSPACE_MARGIN * 2) + HYPERSPACE_MARGIN;
    this.y  = Math.random() * (H - HYPERSPACE_MARGIN * 2) + HYPERSPACE_MARGIN;
    this.vx = 0;
    this.vy = 0;
    this.invincibleTimer = HYPERSPACE_INVINCIBLE;
  }

  /** Reposiciona a nave ao centro após morte. */
  respawn() {
    this.x  = W / 2;
    this.y  = H / 2;
    this.vx = 0;
    this.vy = 0;
    this.shieldEnergy    = SHIELD_RESPAWN;
    this.invincibleTimer = SHIP_INVINCIBLE_TIME;
  }

  /** Custo de escudo ao absorver um asteroide. */
  shieldAbsorb() {
    this.shieldEnergy = Math.max(0, this.shieldEnergy - SHIELD_HIT_COST);
  }

  get isInvincible() { return this.invincibleTimer > 0; }
  get isShielding()  { return this.shielding && this.shieldEnergy > 0; }
  get radius()       { return SHIP_RADIUS; }
}
