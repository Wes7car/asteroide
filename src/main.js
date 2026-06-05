import { Game } from './Game.js';

const canvas    = document.getElementById('c');
const overlayEl = document.getElementById('overlay');

const game = new Game();
game.init(canvas, overlayEl);
