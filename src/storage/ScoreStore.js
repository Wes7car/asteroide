import { ref, push, query, orderByChild, limitToLast, get } from 'firebase/database';
import { db, firebaseAvailable } from './firebase.js';

/**
 * ScoreStore
 * Dupla camada: localStorage (offline-first) + Firebase Realtime DB (online).
 * Funciona graciosamente quando Firebase está indisponível.
 */
export class ScoreStore {
  #hiKey      = 'asteroids_hi';
  #boardKey   = 'asteroids_leaderboard';
  #maxEntries = 10;

  // ─── Fallback em memória (quando localStorage indisponível) ──────────────
  #memHi    = 0;
  #memBoard = [];
  #useMemory = false;

  constructor() {
    try {
      localStorage.getItem('__test__');
    } catch {
      this.#useMemory = true;
      console.warn('[ScoreStore] localStorage indisponível, usando memória.');
    }
  }

  // ─── Hi Score (local) ─────────────────────────────────────────────────────

  /** @returns {number} */
  getHi() {
    if (this.#useMemory) return this.#memHi;
    return parseInt(localStorage.getItem(this.#hiKey) ?? '0', 10);
  }

  /** @param {number} score */
  saveHi(score) {
    if (score <= this.getHi()) return;
    if (this.#useMemory) { this.#memHi = score; return; }
    localStorage.setItem(this.#hiKey, String(score));
  }

  // ─── Leaderboard local ────────────────────────────────────────────────────

  /**
   * @returns {{ name: string, score: number, level: number, date: string }[]}
   */
  getLocalLeaderboard() {
    if (this.#useMemory) return [...this.#memBoard];
    try {
      return JSON.parse(localStorage.getItem(this.#boardKey) ?? '[]');
    } catch {
      return [];
    }
  }

  /** @param {{ name: string, score: number, level: number }} entry */
  #saveLocal(entry) {
    const board = this.getLocalLeaderboard();
    board.push({ ...entry, date: new Date().toLocaleDateString('pt-BR') });
    board.sort((a, b) => b.score - a.score);
    board.splice(this.#maxEntries);

    if (this.#useMemory) {
      this.#memBoard = board;
    } else {
      localStorage.setItem(this.#boardKey, JSON.stringify(board));
    }
    this.saveHi(entry.score);
  }

  // ─── Leaderboard online (Firebase) ───────────────────────────────────────

  /**
   * Salva no leaderboard local e tenta salvar no Firebase.
   * Não bloqueia nem lança exceção se Firebase estiver offline.
   * @param {{ name: string, score: number, level: number }} entry
   */
  async saveToLeaderboard(entry) {
    this.#saveLocal(entry);

    if (!firebaseAvailable) return;

    try {
      await push(ref(db, 'leaderboard'), {
        name:  entry.name.toUpperCase().slice(0, 3),
        score: entry.score,
        level: entry.level,
        date:  new Date().toISOString(),
      });
    } catch (e) {
      console.warn('[ScoreStore] Firebase indisponível, score salvo apenas localmente.', e.message);
    }
  }

  /**
   * Busca o top 10 do Firebase. Fallback para localStorage se offline.
   * @returns {Promise<{ name: string, score: number, level: number, date: string }[]>}
   */
  async getOnlineLeaderboard() {
    if (!firebaseAvailable) return this.getLocalLeaderboard();

    try {
      const q        = query(ref(db, 'leaderboard'), orderByChild('score'), limitToLast(10));
      const snapshot = await get(q);
      if (!snapshot.exists()) return this.getLocalLeaderboard();

      const entries = [];
      snapshot.forEach(child => entries.push(child.val()));
      return entries.sort((a, b) => b.score - a.score);
    } catch (e) {
      console.warn('[ScoreStore] Falha ao buscar leaderboard online, usando local.', e.message);
      return this.getLocalLeaderboard();
    }
  }

  /**
   * Verifica se um score entra no top 10 (para decidir se pede o nome do jogador).
   * @param {number} score
   * @returns {boolean}
   */
  isTopScore(score) {
    const board = this.getLocalLeaderboard();
    if (board.length < this.#maxEntries) return true;
    return score > board[board.length - 1].score;
  }

  /** Limpa todos os dados locais (útil para testes). */
  clear() {
    if (this.#useMemory) { this.#memHi = 0; this.#memBoard = []; return; }
    localStorage.removeItem(this.#hiKey);
    localStorage.removeItem(this.#boardKey);
  }
}
