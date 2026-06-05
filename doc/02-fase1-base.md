# 🔴 Fase 1 — Base Funcional

**Objetivo:** Configurar o ambiente com Vite e migrar o código monolítico para a arquitetura modular.
O jogo deve ficar **funcionalmente idêntico** ao original ao final desta fase.
Nenhuma feature nova — apenas reorganização com qualidade técnica.

**Pré-requisito:** Node.js instalado. Decisões D1 e D2 respondidas em `01-decisoes.md`.

---

## Etapa 1.0 — Configurar Vite ⭐ (nova etapa pela decisão D1)

**Arquivos:** `package.json`, `vite.config.js`, `.gitignore`, `.env.example`
**Duração estimada:** 20 min

**O que fazer:**
- [ ] Rodar `npm create vite@latest . -- --template vanilla` na raiz do projeto
- [ ] Verificar que o `package.json` foi criado corretamente
- [ ] Instalar dependências: `npm install`
- [ ] Ajustar `vite.config.js` para apontar o root para a pasta do projeto:
```js
// vite.config.js
export default {
  root: '.',
  build: { outDir: 'dist' },
}
```
- [ ] Adicionar ao `.gitignore`: `node_modules/`, `dist/`, `.env`
- [ ] Criar `.env.example` com as chaves Firebase (valores vazios):
```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_DATABASE_URL=
VITE_FIREBASE_PROJECT_ID=
```
- [ ] Confirmar que `npm run dev` abre o jogo no browser sem erros

**Atenção:** O Vite resolve imports sem extensão `.js` — os arquivos `src/` podem usar `import { Ship } from './entities/Ship'` (sem `.js`). Mas para manter compatibilidade com ES Modules nativos, **manter a extensão `.js`** nos imports é recomendado.

---

## Etapa 1.1 — Constantes centralizadas

**Arquivo:** `src/constants.js`
**Duração estimada:** 20 min

Mover todos os valores fixos (magic numbers) do código original para o módulo de constantes.
Incluir o `POWER_UP_REGISTRY` e a flag `USE_SAT` já na Fase 1 para não precisar refatorar depois.

**O que fazer:**
- [ ] Verificar se todos os valores do `asteroids_game.js` original estão cobertos em `constants.js`
- [ ] Confirmar que `W`, `H`, `MAX_BULLETS`, `SHIP_THRUST`, `SHIELD_DRAIN` etc. estão exportados
- [ ] Adicionar `STATE` (enum de estados do jogo)
- [ ] Adicionar flag `USE_SAT = false` (habilitada na Fase 3)
- [ ] Adicionar `MAX_LIVES = 5`
- [ ] Adicionar `POWER_UP_REGISTRY` com os 3 tipos iniciais:
```js
export const POWER_UP_REGISTRY = {
  double_shot:  { duration: 8,    color: '#ff0', label: 'TIRO DUPLO' },
  shield_boost: { duration: null, color: '#0cf', label: 'ESCUDO'     },
  extra_life:   { duration: null, color: '#f0f', label: 'VIDA EXTRA' },
  // futuros power-ups entram aqui sem mudar o restante do código
};
```

**Teste de validação:**
Abrir `src/constants.js` no browser devtools e conferir que nenhum import falha.

---

## Etapa 1.2 — Entidade Bullet

**Arquivo:** `src/entities/Bullet.js`
**Duração estimada:** 20 min

A mais simples das entidades — bom ponto de partida.

**O que fazer:**
- [ ] Implementar construtor com `(x, y, vx, vy)`
- [ ] Implementar `update(dt)` — move e decrementa `life`
- [ ] Implementar wrap de posição dentro de `update`
- [ ] Expor getter `isExpired` e `radius`

**Teste de validação:**
```js
const b = new Bullet(100, 100, 5, 0);
b.update(1/60);
console.assert(b.x > 100, 'bala deve mover para a direita');
```

---

## Etapa 1.3 — Entidade Particle

**Arquivo:** `src/entities/Particle.js`
**Duração estimada:** 20 min

**O que fazer:**
- [ ] Implementar campos: `x, y, vx, vy, life, color, active`
- [ ] Implementar `reset(x, y, vx, vy, color, life)` para o pool
- [ ] Implementar `update(dt)` com drag e decay
- [ ] Expor getter `isDead`

**Teste de validação:**
```js
const p = new Particle();
p.reset(0, 0, 1, 1, '#fff');
console.assert(p.active === true);
for (let i = 0; i < 100; i++) p.update(1/60);
console.assert(p.isDead, 'partícula deve morrer após ~40 frames');
```

---

## Etapa 1.4 — Entidade Asteroid

**Arquivo:** `src/entities/Asteroid.js`
**Duração estimada:** 30 min

**O que fazer:**
- [ ] Implementar construtor com `(x, y, size)` e forma poligonal gerada aleatoriamente
- [ ] Implementar `update(dt)` — move e rotaciona (sem wrap — responsabilidade do PhysicsSystem)
- [ ] Implementar `split()` — retorna array de filhos ou vazio
- [ ] Expor getters: `scoreValue`, `collisionRadius`, `tier`
- [ ] Implementar `setAsteroidLevel(level)` para escalar velocidade

**Teste de validação:**
```js
const a = new Asteroid(100, 100, 48);
console.assert(a.tier === 'large');
console.assert(a.pts.length >= 8);
const filhos = a.split();
console.assert(filhos.length === 2);
console.assert(filhos[0].size < a.size);
```

---

## Etapa 1.5 — Entidade Ship

**Arquivo:** `src/entities/Ship.js`
**Duração estimada:** 45 min

A entidade mais complexa da Fase 1.

**O que fazer:**
- [ ] Implementar construtor com posição, velocidade, ângulo, timers
- [ ] Implementar `update(dt, input)` — física completa (thrust, drag, rotação, escudo, timers)
- [ ] Implementar `shoot(bullets)` — retorna `Bullet` ou `null`; suporte futuro a `double_shot` (verificar flag no ship)
- [ ] Implementar `hyperspace()` — teleporta e ativa invencibilidade
- [ ] Implementar `respawn()` — reseta para o centro
- [ ] Implementar `shieldAbsorb()` — desconta energia do escudo
- [ ] Adicionar campo `activePowerUp = null` e `powerUpTimer = 0` (usados na Fase 3)
- [ ] Expor getters: `isInvincible`, `isShielding`, `radius`

**Teste de validação:**
```js
const input = { isDown: () => false, isPressed: () => false };
const ship = new Ship();
ship.update(1/60, input);
console.assert(ship.x === W/2, 'nave parada no centro sem input');
```

---

## Etapa 1.6 — InputSystem

**Arquivo:** `src/systems/InputSystem.js`
**Duração estimada:** 30 min

**O que fazer:**
- [ ] Implementar `init()` — registra listeners de keydown/keyup
- [ ] Implementar `update()` — snapshot para detectar `isPressed`
- [ ] Implementar `isDown(action)` e `isPressed(action)`
- [ ] Implementar `bindElement(el, action)` — touch/mouse para mobile
- [ ] Adicionar ação `mute` mapeada à tecla `KeyM`
- [ ] Garantir que `Space` e `ArrowUp` têm `preventDefault()`

**Teste de validação:**
Abrir o jogo no browser e confirmar que as setas movem a nave e `Space` dispara sem rolar a página.

---

## Etapa 1.7 — PhysicsSystem

**Arquivo:** `src/systems/PhysicsSystem.js`
**Duração estimada:** 15 min

**O que fazer:**
- [ ] Implementar `wrap(obj)` — wrap de posição nos limites do canvas
- [ ] Implementar `wrapAll(items)` — conveniência para arrays

**Teste de validação:**
```js
const p = new PhysicsSystem();
const obj = { x: -1, y: 250 };
p.wrap(obj);
console.assert(obj.x === W - 1, 'wrap no eixo X deve funcionar');
```

---

## Etapa 1.8 — CollisionSystem (circular + estrutura SAT)

**Arquivo:** `src/systems/CollisionSystem.js`
**Duração estimada:** 40 min

Implementar a colisão circular completa **e já preparar a estrutura do SAT** (com o método privado vazio e a flag `USE_SAT`), para não precisar refatorar na Fase 3.

**O que fazer:**
- [ ] Implementar `checkBulletsVsAsteroids(bullets, asteroids)` — retorna array de hits
- [ ] Implementar `checkShipVsAsteroids(ship, asteroids)` — retorna índice ou -1
- [ ] Usar `SHIELD_RADIUS` quando escudo ativo
- [ ] Garantir que nenhuma lista é modificada durante a verificação
- [ ] Adicionar método privado `#satPolygonVsCircle(pts, rot, cx, cy, cr)` com corpo `// TODO Fase 3`
- [ ] Adicionar lógica de despacho baseada em `USE_SAT`:
```js
#detectAsteroid(b, a) {
  if (USE_SAT) return this.#satPolygonVsCircle(a.pts, a.rot, b.x, b.y, b.radius);
  return this.#circleCircle(b.x, b.y, b.radius, a.x, a.y, a.collisionRadius);
}
```

---

## Etapa 1.9 — ParticleSystem (pool)

**Arquivo:** `src/systems/ParticleSystem.js`
**Duração estimada:** 30 min

**O que fazer:**
- [ ] Pré-alocar `PARTICLE_POOL_SIZE` objetos `Particle` no construtor
- [ ] Implementar `emit(x, y, count, color, opts)` — reutiliza objetos inativos
- [ ] Implementar `update(dt)` — atualiza apenas partículas ativas
- [ ] Expor getter `active` — retorna partículas com `life > 0`
- [ ] Implementar `reset()` — desativa todas as partículas

---

## Etapa 1.10 — StarField

**Arquivo:** `src/render/StarField.js`
**Duração estimada:** 15 min

**O que fazer:**
- [ ] Implementar `generate()` — cria array de estrelas aleatórias
- [ ] Implementar `draw(ctx)` — renderiza com `globalAlpha` variável

---

## Etapa 1.11 — Renderers de Entidades

**Arquivos:** `ShipRenderer.js`, `AsteroidRenderer.js`, `HUDRenderer.js`
**Duração estimada:** 45 min total

**ShipRenderer:**
- [ ] Corpo triangular da nave com glow ciano
- [ ] Chama animada aleatória ao propulsionar
- [ ] Círculo de escudo quando `isShielding`
- [ ] Piscar quando `invincibleTimer > 0`

**AsteroidRenderer:**
- [ ] Polígono com vértices em `a.pts`, rotacionado por `a.rot`
- [ ] Cor diferente por tier (large/medium/small)

**HUDRenderer:**
- [ ] Barra de escudo no canvas (canto superior esquerdo)
- [ ] Cor da barra muda conforme nível de energia

---

## Etapa 1.12 — Renderer principal (HiDPI básico)

**Arquivo:** `src/render/Renderer.js`
**Duração estimada:** 30 min

**O que fazer:**
- [ ] Implementar `init(canvas)` com suporte a `devicePixelRatio`
- [ ] Expor `scaleRatio` para ser usado pelo InputSystem no cálculo de offset de touch (necessário pela decisão D4)
- [ ] Implementar `frame(game)` — orquestra todos os renderers na ordem correta:
  1. Limpa canvas (com rastro)
  2. StarField
  3. Asteroides
  4. Balas
  5. Partículas
  6. Nave
  7. HUD canvas

---

## Etapa 1.13 — OverlayManager

**Arquivo:** `src/ui/OverlayManager.js`
**Duração estimada:** 30 min

**O que fazer:**
- [ ] Implementar `init(overlayEl)` — captura elementos filhos do overlay pelo ID
- [ ] Implementar `showMenu()`, `showPause()`, `showGameOver(stats)`
- [ ] `showGameOver` deve receber `{ score, hi, level, topEntries }` para exibir top 3 do leaderboard
- [ ] Implementar `hide()`
- [ ] Implementar `onButton(cb)` — registra callback sem duplicar listeners

---

## Etapa 1.14 — HUDElement

**Arquivo:** `src/ui/HUDElement.js`
**Duração estimada:** 15 min

**O que fazer:**
- [ ] Implementar `init()` — captura elementos DOM por ID
- [ ] Adicionar `aria-live="polite"` nos elementos de score e lives (acessibilidade)
- [ ] Implementar `update({ score, level, lives, hi })` — atualiza `textContent`

---

## Etapa 1.15 — Game.js — Máquina de Estados

**Arquivo:** `src/Game.js`
**Duração estimada:** 90 min (maior etapa da Fase 1)

**O que fazer:**
- [ ] Instanciar todos os sistemas no construtor
- [ ] Implementar `init(canvas, overlayEl)` — inicializa tudo e mostra menu
- [ ] Implementar `start()` — reseta estado e começa o jogo
- [ ] Implementar `pause()` e `resume()`
- [ ] Implementar `#gameOver()` — salva no ScoreStore (localStorage por enquanto)
- [ ] Implementar `#loop(timestamp)` com delta time limitado a 50ms
- [ ] Implementar `#update(dt)` com todas as colisões e lógica de progressão
- [ ] Expor getters públicos para o Renderer: `state`, `ship`, `bullets`, `asteroids`, `particles`
- [ ] Checar ação `mute` no loop e chamar `audio.setMuted()`

**Teste de validação:**
Rodar `npm run dev` e confirmar:
1. Menu aparece
2. Jogo inicia ao clicar no botão
3. Nave se move, gira, propulsiona
4. Tiro funciona com cooldown
5. Asteroides quebram em fragmentos
6. Score atualiza no HUD
7. Escudo drena/regenera
8. Game over ao perder 3 vidas
9. Próximo nível ao limpar a tela
10. HUD completo visível

---

## Etapa 1.16 — index.html e main.js

**Arquivos:** `src/main.js`, `index.html`
**Duração estimada:** 15 min

**O que fazer:**
- [ ] Confirmar que `index.html` referencia `src/main.js` — o Vite resolve o módulo automaticamente
- [ ] Confirmar que todos os IDs do HTML (`overlay-title`, `overlay-btn`, `btnShield` etc.) batem com o código
- [ ] Adicionar botão `btnHyperspace` no HTML (mobile)
- [ ] Confirmar que `aria-label` está em todos os botões mobile

---

## ✅ Critério de Conclusão da Fase 1

- [ ] `npm run dev` abre sem erros no console
- [ ] `npm run build` gera a pasta `dist/` sem erros
- [ ] Todas as mecânicas do jogo original funcionam
- [ ] Código organizado nos módulos corretos
- [ ] Nenhuma variável global solta
- [ ] Nenhum `innerHTML` sendo usado para atualizar o jogo

---

## Etapa 1.1 — Constantes centralizadas

**Arquivo:** `src/constants.js`
**Duração estimada:** 15 min

Mover todos os valores fixos (magic numbers) do código original para o módulo de constantes.

**O que fazer:**
- [ ] Verificar se todos os valores do `asteroids_game.js` original estão cobertos em `constants.js`
- [ ] Confirmar que `W`, `H`, `MAX_BULLETS`, `SHIP_THRUST`, `SHIELD_DRAIN` etc. estão exportados
- [ ] Adicionar `STATE` (enum de estados do jogo)

**Teste de validação:**
Abrir `src/constants.js` no browser devtools e conferir que nenhum import falha.

---

## Etapa 1.2 — Entidade Bullet

**Arquivo:** `src/entities/Bullet.js`
**Duração estimada:** 20 min

A mais simples das entidades — bom ponto de partida.

**O que fazer:**
- [ ] Implementar construtor com `(x, y, vx, vy)`
- [ ] Implementar `update(dt)` — move e decrementa `life`
- [ ] Implementar wrap de posição dentro de `update`
- [ ] Expor getter `isExpired` e `radius`

**Teste de validação:**
```js
const b = new Bullet(100, 100, 5, 0);
b.update(1/60);
console.assert(b.x > 100, 'bala deve mover para a direita');
```

---

## Etapa 1.3 — Entidade Particle

**Arquivo:** `src/entities/Particle.js`
**Duração estimada:** 20 min

**O que fazer:**
- [ ] Implementar campos: `x, y, vx, vy, life, color, active`
- [ ] Implementar `reset(x, y, vx, vy, color, life)` para o pool
- [ ] Implementar `update(dt)` com drag e decay
- [ ] Expor getter `isDead`

**Teste de validação:**
```js
const p = new Particle();
p.reset(0, 0, 1, 1, '#fff');
console.assert(p.active === true);
for (let i = 0; i < 100; i++) p.update(1/60);
console.assert(p.isDead, 'partícula deve morrer após ~40 frames');
```

---

## Etapa 1.4 — Entidade Asteroid

**Arquivo:** `src/entities/Asteroid.js`
**Duração estimada:** 30 min

**O que fazer:**
- [ ] Implementar construtor com `(x, y, size)` e forma poligonal gerada aleatoriamente
- [ ] Implementar `update(dt)` — move e rotaciona (sem wrap — responsabilidade do PhysicsSystem)
- [ ] Implementar `split()` — retorna array de filhos ou vazio
- [ ] Expor getters: `scoreValue`, `collisionRadius`, `tier`
- [ ] Implementar `setAsteroidLevel(level)` para escalar velocidade

**Teste de validação:**
```js
const a = new Asteroid(100, 100, 48);
console.assert(a.tier === 'large');
console.assert(a.pts.length >= 8);
const filhos = a.split();
console.assert(filhos.length === 2);
console.assert(filhos[0].size < a.size);
```

---

## Etapa 1.5 — Entidade Ship

**Arquivo:** `src/entities/Ship.js`
**Duração estimada:** 45 min

A entidade mais complexa da Fase 1.

**O que fazer:**
- [ ] Implementar construtor com posição, velocidade, ângulo, timers
- [ ] Implementar `update(dt, input)` — física completa (thrust, drag, rotação, escudo, timers)
- [ ] Implementar `shoot(bullets)` — retorna `Bullet` ou `null`
- [ ] Implementar `hyperspace()` — teleporta e ativa invencibilidade
- [ ] Implementar `respawn()` — reseta para o centro
- [ ] Implementar `shieldAbsorb()` — desconta energia do escudo
- [ ] Expor getters: `isInvincible`, `isShielding`, `radius`

**Teste de validação:**
```js
const input = { isDown: () => false, isPressed: () => false };
const ship = new Ship();
ship.update(1/60, input);
console.assert(ship.x === W/2, 'nave parada no centro sem input');
```

---

## Etapa 1.6 — InputSystem

**Arquivo:** `src/systems/InputSystem.js`
**Duração estimada:** 30 min

**O que fazer:**
- [ ] Implementar `init()` — registra listeners de keydown/keyup
- [ ] Implementar `update()` — snapshot para detectar `isPressed`
- [ ] Implementar `isDown(action)` e `isPressed(action)`
- [ ] Implementar `bindElement(el, action)` — touch/mouse para mobile
- [ ] Garantir que `Space` e `ArrowUp` têm `preventDefault()`

**Teste de validação:**
Abrir o jogo no browser e confirmar que as setas movem a nave e `Space` dispara sem rolar a página.

---

## Etapa 1.7 — PhysicsSystem

**Arquivo:** `src/systems/PhysicsSystem.js`
**Duração estimada:** 15 min

**O que fazer:**
- [ ] Implementar `wrap(obj)` — wrap de posição nos limites do canvas
- [ ] Implementar `wrapAll(items)` — conveniência para arrays

**Teste de validação:**
```js
const p = new PhysicsSystem();
const obj = { x: -1, y: 250 };
p.wrap(obj);
console.assert(obj.x === W - 1, 'wrap no eixo X deve funcionar');
```

---

## Etapa 1.8 — CollisionSystem (circular)

**Arquivo:** `src/systems/CollisionSystem.js`
**Duração estimada:** 30 min

**O que fazer:**
- [ ] Implementar `checkBulletsVsAsteroids(bullets, asteroids)` — retorna array de hits
- [ ] Implementar `checkShipVsAsteroids(ship, asteroids)` — retorna índice ou -1
- [ ] Usar `SHIELD_RADIUS` quando escudo ativo
- [ ] Garantir que nenhuma lista é modificada durante a verificação

**Teste de validação:**
```js
const cs = new CollisionSystem();
const bullet = { x: 0, y: 0, radius: 3 };
const asteroid = { x: 5, y: 0, collisionRadius: 36 };
const hits = cs.checkBulletsVsAsteroids([bullet], [asteroid]);
console.assert(hits.length === 1);
```

---

## Etapa 1.9 — ParticleSystem (pool)

**Arquivo:** `src/systems/ParticleSystem.js`
**Duração estimada:** 30 min

**O que fazer:**
- [ ] Pré-alocar `PARTICLE_POOL_SIZE` objetos `Particle` no construtor
- [ ] Implementar `emit(x, y, count, color, opts)` — reutiliza objetos inativos
- [ ] Implementar `update(dt)` — atualiza apenas partículas ativas
- [ ] Expor getter `active` — retorna partículas com `life > 0`
- [ ] Implementar `reset()` — desativa todas as partículas

**Teste de validação:**
```js
const ps = new ParticleSystem();
ps.emit(100, 100, 10, '#f00');
console.assert(ps.active.length === 10);
```

---

## Etapa 1.10 — StarField

**Arquivo:** `src/render/StarField.js`
**Duração estimada:** 15 min

**O que fazer:**
- [ ] Implementar `generate()` — cria array de estrelas aleatórias
- [ ] Implementar `draw(ctx)` — renderiza com `globalAlpha` variável

---

## Etapa 1.11 — Renderers de Entidades

**Arquivos:** `ShipRenderer.js`, `AsteroidRenderer.js`, `HUDRenderer.js`
**Duração estimada:** 45 min total

**ShipRenderer:**
- [ ] Corpo triangular da nave com glow ciano
- [ ] Chama animada aleatória ao propulsionar
- [ ] Círculo de escudo quando `isShielding`
- [ ] Piscar quando `invincibleTimer > 0`

**AsteroidRenderer:**
- [ ] Polígono com vértices em `a.pts`, rotacionado por `a.rot`
- [ ] Cor diferente por tier (large/medium/small)

**HUDRenderer:**
- [ ] Barra de escudo no canvas (canto superior esquerdo)
- [ ] Cor da barra muda conforme nível de energia

---

## Etapa 1.12 — Renderer principal (HiDPI básico)

**Arquivo:** `src/render/Renderer.js`
**Duração estimada:** 30 min

**O que fazer:**
- [ ] Implementar `init(canvas)` com suporte a `devicePixelRatio`
- [ ] Implementar `frame(game)` — orquestra todos os renderers na ordem correta:
  1. Limpa canvas (com rastro)
  2. StarField
  3. Asteroides
  4. Balas
  5. Partículas
  6. Nave
  7. HUD canvas

---

## Etapa 1.13 — OverlayManager

**Arquivo:** `src/ui/OverlayManager.js`
**Duração estimada:** 30 min

**O que fazer:**
- [ ] Implementar `init(overlayEl)` — captura elementos filhos do overlay pelo ID
- [ ] Implementar `showMenu()`, `showPause()`, `showGameOver(stats)`
- [ ] Implementar `hide()`
- [ ] Implementar `onButton(cb)` — registra callback sem duplicar listeners

---

## Etapa 1.14 — HUDElement

**Arquivo:** `src/ui/HUDElement.js`
**Duração estimada:** 15 min

**O que fazer:**
- [ ] Implementar `init()` — captura elementos DOM por ID
- [ ] Implementar `update({ score, level, lives, hi })` — atualiza `textContent`

---

## Etapa 1.15 — Game.js — Máquina de Estados

**Arquivo:** `src/Game.js`
**Duração estimada:** 90 min (maior etapa da Fase 1)

**O que fazer:**
- [ ] Instanciar todos os sistemas no construtor
- [ ] Implementar `init(canvas, overlayEl)` — inicializa tudo e mostra menu
- [ ] Implementar `start()` — reseta estado e começa o jogo
- [ ] Implementar `pause()` e `resume()`
- [ ] Implementar `#gameOver()`
- [ ] Implementar `#loop(timestamp)` com delta time limitado a 50ms
- [ ] Implementar `#update(dt)` com:
  - Input da nave
  - Hyperspace
  - Tiro
  - Wrap de todas as entidades
  - Atualização de partículas
  - Colisões balas × asteroides
  - Colisão nave × asteroides (com escudo)
  - Verificação de próximo nível
- [ ] Expor getters públicos para o Renderer: `state`, `ship`, `bullets`, `asteroids`, `particles`

**Teste de validação:**
Abrir `index.html` no browser. O jogo deve:
1. Mostrar o menu
2. Iniciar ao clicar no botão
3. Nave se mover com as setas
4. Asteroides aparecerem e se moverem
5. Tiro funcionar com Espaço
6. Asteroides se quebrarem
7. Próximo nível ao limpar a tela
8. Game over ao perder 3 vidas
9. Score e HUD atualizarem corretamente

---

## Etapa 1.16 — main.js e index.html

**Arquivos:** `src/main.js`, `index.html`
**Duração estimada:** 15 min

**O que fazer:**
- [ ] Confirmar que `main.js` instancia e inicia o Game corretamente
- [ ] Confirmar que `index.html` tem `type="module"` no script
- [ ] Confirmar que todos os IDs do HTML (`overlay-title`, `overlay-btn` etc.) batem com o código

---

## ✅ Critério de Conclusão da Fase 1

O jogo está pronto para a Fase 2 quando:
- [ ] Abre no browser sem erros no console
- [ ] Todas as mecânicas do jogo original funcionam
- [ ] Código organizado nos módulos corretos
- [ ] Nenhuma variável global solta (tudo encapsulado em classes)
- [ ] Nenhum `innerHTML` sendo usado para atualizar o jogo
