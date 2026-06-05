/**
 * OverlayManager
 * Gerencia as telas de menu, pausa e game over sem reconstruir HTML via innerHTML.
 */
export class OverlayManager {
  /** @type {HTMLElement} */ #overlay;
  /** @type {HTMLElement} */ #title;
  /** @type {HTMLElement} */ #subtitle;
  /** @type {HTMLElement} */ #info;
  /** @type {HTMLButtonElement} */ #btn;

  /** @param {HTMLElement} overlayEl */
  init(overlayEl) {
    this.#overlay  = overlayEl;

    // espera elementos estáticos já existentes no HTML
    this.#title    = overlayEl.querySelector('#overlay-title');
    this.#subtitle = overlayEl.querySelector('#overlay-subtitle');
    this.#info     = overlayEl.querySelector('#overlay-info');
    this.#btn      = overlayEl.querySelector('#overlay-btn');
  }

  /** Mostra a tela de menu inicial. */
  showMenu() {
    this.#title.textContent    = 'ASTEROIDS';
    this.#title.style.color    = '#fff';
    this.#title.style.textShadow = '0 0 20px #0ff';
    this.#subtitle.textContent = '← → Girar  |  ↑ Impulso  |  ESPAÇO Atirar';
    this.#info.textContent     = 'S Escudo  |  H Hyperspace  |  ESC Pausa';
    this.#btn.textContent      = '[ INICIAR ]';
    this.#show();
  }

  /** Mostra a tela de pausa. */
  showPause() {
    this.#title.textContent    = 'PAUSADO';
    this.#title.style.color    = '#ff0';
    this.#title.style.textShadow = '0 0 20px #ff0';
    this.#subtitle.textContent = '';
    this.#info.textContent     = 'Pressione ESC ou P para continuar';
    this.#btn.textContent      = '[ CONTINUAR ]';
    this.#show();
  }

  /**
   * Mostra a tela de game over com estatísticas e top 3 do leaderboard.
   * @param {{ score: number, hi: number, level: number, topEntries?: {name:string,score:number}[] }} stats
   */
  showGameOver(stats) {
    this.#title.textContent      = 'GAME OVER';
    this.#title.style.color      = '#f44';
    this.#title.style.textShadow = '0 0 20px #f44';
    this.#subtitle.textContent   = `SCORE: ${stats.score}`;

    let infoText = `RECORDE: ${stats.hi}  |  NÍVEL: ${stats.level}`;
    if (stats.topEntries && stats.topEntries.length > 0) {
      const top = stats.topEntries
        .map((e, i) => `${i + 1}. ${e.name} ${e.score}`)
        .join('  ');
      infoText += `\n${top}`;
    }
    this.#info.textContent  = infoText;
    this.#info.style.whiteSpace = 'pre';
    this.#btn.textContent   = '[ JOGAR NOVAMENTE ]';
    this.#show();
  }

  /** Esconde o overlay. */
  hide() {
    this.#overlay.style.display = 'none';
  }

  /**
   * Registra callback para o botão principal.
   * @param {() => void} cb
   */
  onButton(cb) {
    // remove listeners antigos clonando o elemento
    const newBtn = this.#btn.cloneNode(true);
    this.#btn.replaceWith(newBtn);
    this.#btn = /** @type {HTMLButtonElement} */ (newBtn);
    this.#btn.addEventListener('click', cb);
  }

  #show() {
    this.#overlay.style.display = 'flex';
  }
}
