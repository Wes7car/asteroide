/**
 * InputSystem
 * Abstrai teclado, touch e (futuro) Gamepad API.
 * Outros sistemas consultam ações nomeadas, não teclas específicas.
 */
export class InputSystem {
  /** @type {Map<string, string[]>} ação → lista de keyCodes */
  #bindings = {
    left:       ['ArrowLeft',  'KeyA'],
    right:      ['ArrowRight', 'KeyD'],
    thrust:     ['ArrowUp',    'KeyW'],
    fire:       ['Space'],
    shield:     ['KeyS'],
    hyperspace: ['KeyH'],
    pause:      ['Escape',     'KeyP'],
    mute:       ['KeyM'],
  };

  #keys     = new Set(); // teclas pressionadas agora
  #prevKeys = new Set(); // teclas pressionadas no frame anterior
  #touched  = new Set(); // ações ativas por touch/mouse

  init() {
    document.addEventListener('keydown', e => {
      this.#keys.add(e.code);
      if (e.code === 'Space' || e.code === 'ArrowUp') e.preventDefault();
    });
    document.addEventListener('keyup', e => {
      this.#keys.delete(e.code);
    });
  }

  /** Deve ser chamado uma vez por frame, antes dos updates das entidades. */
  update() {
    this.#prevKeys = new Set(this.#keys);
  }

  /**
   * Registra um elemento DOM para acionar uma ação por touch/mouse (mobile).
   * @param {HTMLElement} el @param {string} action
   */
  bindElement(el, action) {
    const on  = () => this.#touched.add(action);
    const off = () => this.#touched.delete(action);
    el.addEventListener('touchstart', e => { e.preventDefault(); on(); }, { passive: false });
    el.addEventListener('touchend',   e => { e.preventDefault(); off(); });
    el.addEventListener('mousedown',  on);
    el.addEventListener('mouseup',    off);
    el.addEventListener('mouseleave', off);
  }

  /**
   * Retorna true enquanto a ação estiver pressionada.
   * @param {string} action
   */
  isDown(action) {
    if (this.#touched.has(action)) return true;
    const codes = this.#bindings[action];
    if (!codes) return false;
    return codes.some(c => this.#keys.has(c));
  }

  /**
   * Retorna true apenas no primeiro frame em que a ação foi pressionada.
   * @param {string} action
   */
  isPressed(action) {
    const codes = this.#bindings[action];
    if (!codes) return false;
    return codes.some(c => this.#keys.has(c) && !this.#prevKeys.has(c));
  }
}
