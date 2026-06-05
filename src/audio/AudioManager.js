/**
 * AudioManager
 * Sons gerados proceduralmente via Web Audio API.
 * — masterGain: controle global de mute sem interromper nós ativos
 * — playThrust: nó persistente (não cria oscilador a cada frame)
 */
export class AudioManager {
  /** @type {AudioContext|null} */
  #ctx        = null;
  /** @type {GainNode|null} masterGain conectado a destination */
  #masterGain = null;
  #muted      = false;

  // ── Thrust: nó único persistente ──────────────────────────────────────────
  /** @type {OscillatorNode|null} */
  #thrustOsc  = null;
  /** @type {GainNode|null} */
  #thrustGain = null;
  #thrustActive = false;

  // ─── Inicialização ────────────────────────────────────────────────────────

  /**
   * Inicializa o AudioContext.
   * Deve ser chamado após interação do usuário (política de autoplay dos browsers).
   */
  init() {
    if (this.#ctx) return;
    try {
      this.#ctx = new (window.AudioContext || window.webkitAudioContext)();

      // masterGain: ponto único de controle de volume/mute
      this.#masterGain = this.#ctx.createGain();
      this.#masterGain.gain.value = 1;
      this.#masterGain.connect(this.#ctx.destination);

      // Cria o nó de thrust (oscilador persistente, começa silencioso)
      this.#createThrustNode();
    } catch (e) {
      console.warn('[AudioManager] Web Audio API indisponível:', e.message);
      this.#ctx = null;
    }
  }

  // ─── Sons pontuais ────────────────────────────────────────────────────────

  /** Tiro: pulso tonal descendente ~80ms. */
  playShoot() {
    if (!this.#ready) return;
    const osc  = this.#ctx.createOscillator();
    const gain = this.#ctx.createGain();
    osc.connect(gain);
    gain.connect(this.#masterGain);

    const t = this.#ctx.currentTime;
    osc.frequency.setValueAtTime(700, t);
    osc.frequency.exponentialRampToValueAtTime(180, t + 0.08);
    gain.gain.setValueAtTime(0.25, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    osc.start(t);
    osc.stop(t + 0.08);
  }

  /**
   * Explosão: ruído branco filtrado, duração proporcional ao tier.
   * @param {'large'|'medium'|'small'} tier
   */
  playExplosion(tier) {
    if (!this.#ready) return;
    const cfg = {
      large:  { d: 0.6,  v: 0.5,  freq: 500  },
      medium: { d: 0.35, v: 0.35, freq: 800  },
      small:  { d: 0.18, v: 0.22, freq: 1300 },
    };
    const { d, v, freq } = cfg[tier] ?? cfg.medium;

    const bufSize = Math.floor(this.#ctx.sampleRate * d);
    const buffer  = this.#ctx.createBuffer(1, bufSize, this.#ctx.sampleRate);
    const data    = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;

    const source = this.#ctx.createBufferSource();
    source.buffer = buffer;

    const filter = this.#ctx.createBiquadFilter();
    filter.type            = 'lowpass';
    filter.frequency.value = freq;

    const gain = this.#ctx.createGain();
    const t = this.#ctx.currentTime;
    gain.gain.setValueAtTime(v, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + d);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.#masterGain);
    source.start(t);
    source.stop(t + d);
  }

  /**
   * Propulsor: ativa/desativa o nó persistente.
   * Chame com `active=true` quando thrust começa e `active=false` quando para.
   * @param {boolean} active
   */
  setThrust(active) {
    if (!this.#ready || this.#thrustActive === active) return;
    this.#thrustActive = active;

    const t = this.#ctx.currentTime;
    if (active) {
      this.#thrustGain.gain.cancelScheduledValues(t);
      this.#thrustGain.gain.setValueAtTime(0.001, t);
      this.#thrustGain.gain.linearRampToValueAtTime(0.07, t + 0.04);
    } else {
      this.#thrustGain.gain.cancelScheduledValues(t);
      this.#thrustGain.gain.setValueAtTime(this.#thrustGain.gain.value, t);
      this.#thrustGain.gain.linearRampToValueAtTime(0.001, t + 0.08);
    }
  }

  /** Escudo absorvendo colisão: pulso ressonante. */
  playShield() {
    if (!this.#ready) return;
    const osc  = this.#ctx.createOscillator();
    const gain = this.#ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 520;
    osc.connect(gain);
    gain.connect(this.#masterGain);

    const t = this.#ctx.currentTime;
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    osc.start(t);
    osc.stop(t + 0.2);
  }

  /** Subida de nível: sequência ascendente de 4 notas. */
  playLevelUp() {
    if (!this.#ready) return;
    const notes = [330, 440, 550, 660];
    notes.forEach((freq, i) => {
      const osc  = this.#ctx.createOscillator();
      const gain = this.#ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = freq;
      osc.connect(gain);
      gain.connect(this.#masterGain);

      const t = this.#ctx.currentTime + i * 0.11;
      gain.gain.setValueAtTime(0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
      osc.start(t);
      osc.stop(t + 0.13);
    });
  }

  /** Game over: tom descendente longo. */
  playGameOver() {
    if (!this.#ready) return;
    const osc  = this.#ctx.createOscillator();
    const gain = this.#ctx.createGain();
    osc.type = 'sawtooth';
    osc.connect(gain);
    gain.connect(this.#masterGain);

    const t = this.#ctx.currentTime;
    osc.frequency.setValueAtTime(280, t);
    osc.frequency.exponentialRampToValueAtTime(55, t + 1.4);
    gain.gain.setValueAtTime(0.4, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 1.4);
    osc.start(t);
    osc.stop(t + 1.4);
  }

  // ─── Controles de volume ──────────────────────────────────────────────────

  /** @param {boolean} v */
  setMuted(v) {
    this.#muted = v;
    if (!this.#masterGain) return;
    // Fade suave para não dar clique abrupto
    const t = this.#ctx.currentTime;
    this.#masterGain.gain.cancelScheduledValues(t);
    this.#masterGain.gain.setValueAtTime(this.#masterGain.gain.value, t);
    this.#masterGain.gain.linearRampToValueAtTime(v ? 0 : 1, t + 0.05);
  }

  get isMuted() { return this.#muted; }

  // ─── Privados ─────────────────────────────────────────────────────────────

  get #ready() { return !!this.#ctx; }

  /** Cria o oscilador persistente de thrust (começa silencioso). */
  #createThrustNode() {
    this.#thrustOsc  = this.#ctx.createOscillator();
    this.#thrustGain = this.#ctx.createGain();

    // Som de motor: sawtooth grave + leve distorção natural
    this.#thrustOsc.type            = 'sawtooth';
    this.#thrustOsc.frequency.value = 75;
    this.#thrustGain.gain.value     = 0.001; // silencioso até setThrust(true)

    this.#thrustOsc.connect(this.#thrustGain);
    this.#thrustGain.connect(this.#masterGain);
    this.#thrustOsc.start();
  }
}
