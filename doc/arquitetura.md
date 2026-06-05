# Planejamento de Arquitetura — Asteroids Moderno

## 1. Diagnóstico do Estado Atual

### Problemas estruturais
- Todo o código JavaScript está em um único arquivo flat (~300 linhas), sem separação de responsabilidades
- Estado do jogo espalhado em variáveis globais soltas (`score`, `hi`, `level`, `lives`, `ship`, `bullets`, `asteroids`, etc.)
- A `loop()` acumula física, input, colisão, render e lógica de progressão no mesmo bloco
- `updateHUD()` manipula o DOM diretamente de dentro da lógica de jogo (acoplamento forte)
- `gameOver()` reconstrói o HTML via `innerHTML` com estilos inline — frágil e difícil de manter
- Canvas fixo em `680x480`, sem suporte a telas maiores ou DPI alto (Retina/HiDPI)
- Detecção de colisão puramente circular — imprecisa para formas irregulares dos asteroides
- `shootCooldown` é uma variável global solta, fora de qualquer objeto
- Sem sistema de som
- Sem persistência de high score (reinicia ao fechar a aba)
- Controles mobile incompletos: não há botão de escudo nem hyperspace

---

## 2. Visão Geral da Arquitetura Alvo

A proposta organiza o código em **módulos ES** (sem bundler obrigatório — funciona com `type="module"` direto no browser) divididos por responsabilidade:

```
src/
├── main.js               ← ponto de entrada, inicializa tudo
├── Game.js               ← máquina de estados e game loop
├── constants.js          ← todas as constantes (W, H, FPS, etc.)
│
├── entities/
│   ├── Ship.js           ← classe Ship
│   ├── Asteroid.js       ← classe Asteroid
│   ├── Bullet.js         ← classe Bullet
│   └── Particle.js       ← classe Particle
│
├── systems/
│   ├── InputSystem.js    ← teclado, touch, gamepad
│   ├── PhysicsSystem.js  ← movimento, wrap, fricção
│   ├── CollisionSystem.js← detecção e resposta a colisões
│   └── ParticleSystem.js ← pool de partículas
│
├── render/
│   ├── Renderer.js       ← orquestra o render de cada frame
│   ├── ShipRenderer.js
│   ├── AsteroidRenderer.js
│   ├── HUDRenderer.js    ← canvas HUD (barra de escudo, etc.)
│   └── StarField.js      ← fundo estrelas (camada estática)
│
├── ui/
│   ├── OverlayManager.js ← gerencia telas (menu, pause, game over)
│   └── HUDElement.js     ← atualiza elementos DOM do HUD
│
├── audio/
│   └── AudioManager.js   ← Web Audio API (shoot, explosion, thrust)
│
└── storage/
    └── ScoreStore.js     ← localStorage para high score
```

---

## 3. Módulos Detalhados

### 3.1 `constants.js`
Centraliza todos os "magic numbers" que hoje estão espalhados pelo código.

```js
export const W = 680;
export const H = 480;
export const MAX_BULLETS = 5;
export const SHOOT_COOLDOWN = 8;
export const SHIP_TURN_SPEED = 0.065;
export const SHIP_THRUST = 0.18;
export const SHIP_MAX_SPEED = 6;
export const SHIP_DRAG = 0.99;
export const SHIELD_DRAIN = 0.25;
export const SHIELD_REGEN = 0.05;
export const ASTEROID_SPLIT_THRESHOLD = 20;
export const STAR_COUNT = 120;
```

---

### 3.2 `Game.js` — Máquina de Estados

Substitui a variável `state` global por uma classe com transições explícitas.

**Estados:** `MENU` → `PLAYING` → `PAUSED` → `GAME_OVER`

```js
export class Game {
  constructor(canvas) { ... }

  start()   { /* transição MENU → PLAYING */ }
  pause()   { /* transição PLAYING → PAUSED */ }
  resume()  { /* transição PAUSED → PLAYING */ }
  over()    { /* transição PLAYING → GAME_OVER */ }
  restart() { /* reinicia estado sem recarregar página */ }

  // game loop
  #loop(timestamp) { ... }
  #update(dt) { ... }  // lógica com delta time
  #render() { ... }    // delega ao Renderer
}
```

**Melhoria importante:** uso de **delta time** (`dt`) no `update`, em vez de assumir 60fps fixo. Isso garante física consistente em monitores de 120Hz ou quando o browser throttle a aba.

---

### 3.3 Entidades como Classes

Cada entidade encapsula seu próprio estado e lógica de update.

**`Ship.js`**
```js
export class Ship {
  constructor() {
    this.x = W / 2; this.y = H / 2;
    this.vx = 0; this.vy = 0;
    this.angle = -Math.PI / 2;
    this.shieldEnergy = 100;
    this.invincibleTimer = 0;
    this.shootCooldown = 0;
  }

  update(dt, input) { ... }
  shoot() { ... }         // retorna Bullet ou null
  respawn() { ... }
  get isInvincible() { ... }
  get isShielding() { ... }
}
```

**`Asteroid.js`**
```js
export class Asteroid {
  constructor(x, y, size, tier) { ... }
  update(dt) { ... }
  split() { /* retorna array de Asteroids filhos */ }
  get scoreValue() { ... }
  get collisionRadius() { ... }
}
```

**`Bullet.js`**
```js
export class Bullet {
  constructor(x, y, vx, vy) { ... }
  update(dt) { ... }
  get isExpired() { ... }
}
```

---

### 3.4 `InputSystem.js`

Desacopla completamente a entrada do resto do jogo. Outros sistemas consultam um snapshot imutável a cada frame.

```js
export class InputSystem {
  #keys = new Set();
  #prevKeys = new Set();

  init() {
    // registra keydown/keyup
    // registra touch para mobile
    // registra Gamepad API (bônus)
  }

  update() {
    this.#prevKeys = new Set(this.#keys);
  }

  isDown(action)    { /* ex: 'thrust', 'fire', 'shield' */ }
  isPressed(action) { /* true apenas no primeiro frame */ }

  // mapeamento de ações para teclas (configurável)
  #bindings = {
    left:      ['ArrowLeft', 'KeyA'],
    right:     ['ArrowRight', 'KeyD'],
    thrust:    ['ArrowUp', 'KeyW'],
    fire:      ['Space'],
    shield:    ['KeyS'],
    hyperspace:['KeyH'],
    pause:     ['Escape', 'KeyP'],
  };
}
```

---

### 3.5 `CollisionSystem.js`

Separa a detecção de colisão em um local único, tornando-a substituível.

**Fase 1 (atual):** colisão circular simples — mantida por performance.  
**Fase 2 (melhoria):** SAT (Separating Axis Theorem) para asteroides, usando os vértices já gerados.

```js
export class CollisionSystem {
  checkBulletsVsAsteroids(bullets, asteroids) { ... }
  checkShipVsAsteroids(ship, asteroids) { ... }

  // privados
  #circleCircle(ax, ay, ar, bx, by, br) { ... }
  #pointInPolygon(px, py, poly) { ... } // futura melhoria
}
```

---

### 3.6 `AudioManager.js` — Web Audio API

Geração procedural de sons (sem arquivos externos necessários).

```js
export class AudioManager {
  #ctx = new AudioContext();

  playShoot()     { /* oscilador curto, freq descendente */ }
  playExplosion(size) { /* ruído branco filtrado, duração proporcional ao size */ }
  playThrust()    { /* ruído contínuo com gain dinâmico */ }
  playShield()    { /* tom pulsante */ }
  playLevelUp()   { /* sequência de notas */ }
  playGameOver()  { /* tom descendente longo */ }

  setMuted(v) { ... }
}
```

---

### 3.7 `ScoreStore.js`

```js
export class ScoreStore {
  #key = 'asteroids_hi';

  getHi()       { return parseInt(localStorage.getItem(this.#key) ?? '0'); }
  saveHi(score) { localStorage.setItem(this.#key, score); }

  // futura expansão: top 10 com nome do jogador
  getLeaderboard() { ... }
  saveLeaderboard(entries) { ... }
}
```

---

### 3.8 `Renderer.js` — Canvas HiDPI

Resolve o problema de tela borrada em displays Retina.

```js
export class Renderer {
  init(canvas) {
    const dpr = window.devicePixelRatio || 1;
    canvas.width  = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width  = W + 'px';
    canvas.style.height = H + 'px';
    this.ctx = canvas.getContext('2d');
    this.ctx.scale(dpr, dpr);
  }

  frame(game) {
    this.#clear();
    this.starField.draw(this.ctx);
    game.asteroids.forEach(a => AsteroidRenderer.draw(this.ctx, a));
    game.bullets.forEach(b => BulletRenderer.draw(this.ctx, b));
    ParticleRenderer.draw(this.ctx, game.particles);
    ShipRenderer.draw(this.ctx, game.ship);
    HUDRenderer.draw(this.ctx, game);
  }
}
```

---

## 4. Melhorias de Gameplay

| Funcionalidade | Estado atual | Proposta |
|---|---|---|
| Canvas responsivo | Fixo 680×480 | Escala proporcional ao viewport |
| Delta time | Não usa (assume 60fps) | `dt` em todos os updates |
| High score | Perde ao fechar aba | `localStorage` persistente |
| Som | Sem som | Web Audio API procedural |
| Gamepad | Não suportado | Gamepad API |
| Pausa | Não existe | Tecla `ESC` / `P` |
| Power-ups | Não existe | Tiro duplo, escudo extra, velocidade |
| Inimigos (saucer) | Não existe | OVNI clássico que atira no jogador |
| Efeito de tela cheia | Não existe | Fullscreen API |
| Mobile — controles | 4 botões básicos | + botão Escudo + Hyperspace + Joystick virtual |
| Colisão | Círculo | SAT com vértices reais dos asteroides |
| Partículas | Array simples | Object pool (evita GC pressure) |

---

## 5. Estrutura de Arquivos Final

```
asteroide/
├── index.html                  ← renomear de asteroids_game.html
├── asteroids_game.css
│
├── src/
│   ├── main.js
│   ├── Game.js
│   ├── constants.js
│   ├── entities/
│   │   ├── Ship.js
│   │   ├── Asteroid.js
│   │   ├── Bullet.js
│   │   └── Particle.js
│   ├── systems/
│   │   ├── InputSystem.js
│   │   ├── PhysicsSystem.js
│   │   ├── CollisionSystem.js
│   │   └── ParticleSystem.js
│   ├── render/
│   │   ├── Renderer.js
│   │   ├── ShipRenderer.js
│   │   ├── AsteroidRenderer.js
│   │   ├── HUDRenderer.js
│   │   └── StarField.js
│   ├── ui/
│   │   ├── OverlayManager.js
│   │   └── HUDElement.js
│   ├── audio/
│   │   └── AudioManager.js
│   └── storage/
│       └── ScoreStore.js
│
└── doc/
    └── arquitetura.md          ← este documento
```

---

## 6. Roadmap de Implementação

### Fase 1 — Refatoração estrutural (sem mudar gameplay)
1. Criar `constants.js` e mover todos os magic numbers
2. Extrair classes `Ship`, `Asteroid`, `Bullet`, `Particle`
3. Criar `InputSystem` e remover o objeto `keys` global
4. Separar `update()` e `render()` dentro da `loop()`
5. Criar `Game.js` com a máquina de estados
6. Criar `ScoreStore.js` com `localStorage`

### Fase 2 — Melhorias técnicas
7. Adicionar delta time (`dt`) em todos os updates
8. Resolver HiDPI no `Renderer`
9. Criar `AudioManager` com sons procedurais
10. Implementar `Object Pool` para partículas
11. Canvas responsivo com `ResizeObserver`

### Fase 3 — Novos recursos de gameplay
12. Sistema de pausa (`ESC`)
13. Power-ups (drop aleatório ao destruir asteroide grande)
14. OVNI inimigo (aparece a partir do nível 3)
15. Joystick virtual para mobile
16. Suporte a Gamepad API
17. Leaderboard local (top 10)

---

## 7. Convenções de Código

- **Vite** como bundler e dev server — `npm run dev` para desenvolvimento, `npm run build` para produção
- **ES Modules** com resolução automática pelo Vite (sem extensão `.js` obrigatória nos imports)
- **Classes** para entidades, **funções puras** para sistemas stateless
- **Private fields** (`#`) para encapsulamento interno das classes
- **JSDoc** nos métodos públicos de cada módulo
- **Nenhum** `innerHTML` para lógica de jogo — apenas `textContent` e manipulação direta de elementos
- Nomes em **inglês** no código; textos visíveis ao jogador em **português**
- Variáveis de ambiente via `import.meta.env.VITE_*` — nunca hardcodar chaves de API

---

## 8. Decisões Técnicas Aplicadas

| Decisão | Escolha | Impacto na arquitetura |
|---|---|---|
| D1 — Bundler | **Vite** | Adiciona `package.json`, `vite.config.js`; build vai para `dist/` |
| D2 — Colisão | **Circular → SAT** | `CollisionSystem` com flag `USE_SAT` em `constants.js` |
| D3 — Áudio | **Web Audio API** (Tone.js no futuro) | `AudioManager` procedural; Tone.js como dependência opcional |
| D4 — Canvas | **ResizeObserver + scale CSS** | `Renderer` expõe `scaleRatio` para cálculo de offset de touch |
| D5 — Leaderboard | **Firebase Realtime DB** | `ScoreStore` com duas camadas: localStorage + Firebase SDK |
| D6 — Mobile | **Botões agora, Joystick na Fase 3** | `VirtualJoystick.js` planejado mas não implementado na Fase 1-2 |
| D7 — Saucer | **Dois tipos** (large + small) | `Saucer.js` com parâmetro `type`; comportamento diferente por tipo |
| D8 — Power-ups | **3 tipos + registry extensível** | `POWER_UP_REGISTRY` em `constants.js` para adição futura sem refatoração |

---

## 9. Estrutura de Arquivos Atualizada

```
asteroide/
├── index.html                  ← entry point (Vite injeta o script)
├── package.json                ← dependências: vite, firebase
├── vite.config.js              ← configuração do Vite
├── .env                        ← variáveis de ambiente Firebase (não commitar)
├── .env.example                ← template das variáveis (commitar)
├── .gitignore                  ← inclui dist/, node_modules/, .env
├── asteroids_game.css          ← estilos globais
│
├── src/
│   ├── main.js                 ← entry point do Vite
│   ├── Game.js                 ← máquina de estados + game loop
│   ├── constants.js            ← constantes + POWER_UP_REGISTRY + USE_SAT flag
│   │
│   ├── entities/
│   │   ├── Ship.js
│   │   ├── Asteroid.js
│   │   ├── Bullet.js
│   │   ├── Particle.js
│   │   ├── Saucer.js           ← NOVO (Fase 3) — dois tipos: large/small
│   │   └── PowerUp.js          ← NOVO (Fase 3) — usa POWER_UP_REGISTRY
│   │
│   ├── systems/
│   │   ├── InputSystem.js
│   │   ├── PhysicsSystem.js
│   │   ├── CollisionSystem.js  ← suporte a SAT via flag
│   │   └── ParticleSystem.js
│   │
│   ├── render/
│   │   ├── Renderer.js         ← HiDPI + ResizeObserver
│   │   ├── ShipRenderer.js
│   │   ├── AsteroidRenderer.js
│   │   ├── SaucerRenderer.js   ← NOVO (Fase 3)
│   │   ├── PowerUpRenderer.js  ← NOVO (Fase 3)
│   │   ├── HUDRenderer.js
│   │   └── StarField.js
│   │
│   ├── ui/
│   │   ├── OverlayManager.js
│   │   ├── HUDElement.js
│   │   └── VirtualJoystick.js  ← NOVO (Fase 3 opcional)
│   │
│   ├── audio/
│   │   └── AudioManager.js     ← Web Audio API procedural
│   │
│   └── storage/
│       └── ScoreStore.js       ← localStorage + Firebase (Fase 2+)
│
└── doc/
    ├── 00-indice.md
    ├── 01-decisoes.md          ← decisões respondidas
    ├── 02-fase1-base.md
    ├── 03-fase2-melhorias.md
    ├── 04-fase3-gameplay.md
    ├── 05-checklist.md
    └── arquitetura.md          ← este documento
```
