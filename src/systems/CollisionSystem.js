import { USE_SAT, SHIELD_RADIUS } from '../constants.js';

/**
 * CollisionSystem
 * Detecta e resolve colisões entre entidades.
 * Fase 1: colisão circular simples (USE_SAT = false).
 * Fase 3 opcional: SAT com vértices reais (USE_SAT = true em constants.js).
 */
export class CollisionSystem {
  /**
   * Verifica balas vs asteroides.
   * Retorna pares { bulletIndex, asteroidIndex } para cada colisão.
   * @param {import('../entities/Bullet.js').Bullet[]} bullets
   * @param {import('../entities/Asteroid.js').Asteroid[]} asteroids
   * @returns {{ bulletIndex: number, asteroidIndex: number }[]}
   */
  checkBulletsVsAsteroids(bullets, asteroids) {
    const hits        = [];
    const hitAsteroids = new Set();
    const hitBullets   = new Set();

    bullets.forEach((b, bi) => {
      asteroids.forEach((a, ai) => {
        if (hitAsteroids.has(ai) || hitBullets.has(bi)) return;
        if (this.#detectAsteroid(b, a)) {
          hits.push({ bulletIndex: bi, asteroidIndex: ai });
          hitAsteroids.add(ai);
          hitBullets.add(bi);
        }
      });
    });

    return hits;
  }

  /**
   * Verifica nave vs asteroides. Retorna índice do asteroide colidido ou -1.
   * @param {import('../entities/Ship.js').Ship} ship
   * @param {import('../entities/Asteroid.js').Asteroid[]} asteroids
   * @returns {number} índice do asteroide ou -1
   */
  checkShipVsAsteroids(ship, asteroids) {
    const r = ship.isShielding ? SHIELD_RADIUS : ship.radius;
    for (let i = 0; i < asteroids.length; i++) {
      const a = asteroids[i];
      if (this.#circleCircle(ship.x, ship.y, r, a.x, a.y, a.collisionRadius)) {
        return i;
      }
    }
    return -1;
  }

  // ─── Detecção interna ────────────────────────────────────────────────────────

  /** Despacha para circular ou SAT conforme a flag USE_SAT. */
  #detectAsteroid(projectile, asteroid) {
    if (USE_SAT) {
      return this.#satPolygonVsCircle(
        asteroid.pts, asteroid.rot,
        projectile.x, projectile.y, projectile.radius,
      );
    }
    return this.#circleCircle(
      projectile.x, projectile.y, projectile.radius,
      asteroid.x,   asteroid.y,   asteroid.collisionRadius,
    );
  }

  /** Colisão circular simples O(1). */
  #circleCircle(ax, ay, ar, bx, by, br) {
    return Math.hypot(ax - bx, ay - by) < ar + br;
  }

  /**
   * SAT: polígono rotacionado vs círculo.
   * Habilitado via USE_SAT = true em constants.js (Fase 3).
   * @param {{x:number,y:number}[]} pts vértices locais do asteroide
   * @param {number} rot rotação atual do asteroide (radianos)
   * @param {number} cx centro X do círculo
   * @param {number} cy centro Y do círculo
   * @param {number} cr raio do círculo
   */
  #satPolygonVsCircle(pts, rot, cx, cy, cr) {
    // TODO Fase 3: implementar SAT completo
    // Por ora retorna false para não causar comportamento inesperado se USE_SAT for ligado antes da implementação
    void pts; void rot; void cx; void cy; void cr;
    return false;
  }
}
