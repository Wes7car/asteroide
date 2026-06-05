/**
 * HUDElement
 * Atualiza os elementos DOM do HUD (score, level, lives, hi-score).
 * Separado do lógica de jogo para evitar acoplamento direto com o DOM.
 */
export class HUDElement {
  #scoreEl;
  #levelEl;
  #livesEl;
  #hiEl;

  init() {
    this.#scoreEl = document.getElementById('score-disp');
    this.#levelEl = document.getElementById('level-disp');
    this.#livesEl = document.getElementById('lives-disp');
    this.#hiEl    = document.getElementById('hi-disp');
  }

  /**
   * @param {{ score: number, level: number, lives: number, hi: number }} state
   */
  update({ score, level, lives, hi }) {
    this.#scoreEl.textContent = score;
    this.#levelEl.textContent = level;
    this.#hiEl.textContent    = hi;
    this.#livesEl.textContent = '♦'.repeat(Math.max(0, lives));
  }
}
