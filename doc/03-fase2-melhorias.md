# 🟡 Fase 2 — Melhorias Técnicas

**Objetivo:** Melhorar qualidade técnica sem alterar gameplay.
Ao final desta fase o jogo deve ser visualmente mais nítido, ter som, persistir o recorde **na nuvem** e funcionar bem no mobile.

**Pré-requisito:** Fase 1 concluída. Decisões D3, D4 e D5 respondidas em `01-decisoes.md`.

---

## Etapa 2.0 — Configurar Firebase ⭐ (nova etapa pela decisão D5)

**Arquivos:** `.env`, `src/storage/firebase.js` (novo)
**Duração estimada:** 30 min

**O que fazer:**
- [ ] Criar projeto no [Firebase Console](https://console.firebase.google.com)
- [ ] Ativar **Realtime Database** (não Firestore — mais simples para leaderboard)
- [ ] Configurar regras de segurança do banco:
```json
{
  "rules": {
    "leaderboard": {
      ".read": true,
      ".write": "newData.child('score').isNumber() && newData.child('score').val() > 0 && newData.child('name').isString() && newData.child('name').val().length <= 3"
    }
  }
}
```
- [ ] Instalar Firebase SDK: `npm install firebase`
- [ ] Criar `src/storage/firebase.js` com a inicialização:
```js
import { initializeApp } from 'firebase/app';
import { getDatabase }   from 'firebase/database';

const firebaseConfig = {
  apiKey:      import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:  import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId:   import.meta.env.VITE_FIREBASE_PROJECT_ID,
};

export const app = initializeApp(firebaseConfig);
export const db  = getDatabase(app);
```
- [ ] Copiar `.env.example` para `.env` e preencher com as chaves do projeto Firebase
- [ ] Confirmar que `npm run dev` não lança erros de variável de ambiente

---

## Etapa 2.1 — Delta Time preciso em todas as entidades

**Arquivos:** `Ship.js`, `Asteroid.js`, `Bullet.js`, `Particle.js`
**Duração estimada:** 45 min

**O que fazer:**
- [ ] `Ship.update(dt, input)` — multiplicar `SHIP_THRUST` e `SHIP_TURN_SPEED` por `dt`
- [ ] `Asteroid.update(dt)` — multiplicar `vx/vy` e `rotSpeed` por `dt`
- [ ] `Bullet.update(dt)` — multiplicar `vx/vy` por `dt`; `life -= dt * 60`
- [ ] `Particle.update(dt)` — multiplicar `PARTICLE_DECAY` e `PARTICLE_DRAG` por `dt`
- [ ] Fricção frame-rate independent: `vx *= Math.pow(SHIP_DRAG, dt * 60)`
- [ ] Retestar — velocidades devem parecer iguais em 60Hz e 120Hz

---

## Etapa 2.2 — HiDPI (Retina / Alta densidade)

**Arquivo:** `src/render/Renderer.js`
**Duração estimada:** 20 min

**O que fazer:**
- [ ] Ler `window.devicePixelRatio` no `init()`
- [ ] Multiplicar `canvas.width` e `canvas.height` pelo DPR
- [ ] Aplicar `ctx.scale(dpr, dpr)`
- [ ] Manter `canvas.style.width/height` em `W/H` pixels CSS

---

## Etapa 2.3 — Canvas responsivo com ResizeObserver (D4)

**Arquivo:** `src/render/Renderer.js`
**Duração estimada:** 40 min

**O que fazer:**
- [ ] Implementar `#setupResize(canvas)`:
```js
#setupResize(canvas) {
  const observer = new ResizeObserver(() => {
    const container = canvas.parentElement;
    const scaleX = container.clientWidth  / W;
    const scaleY = container.clientHeight / H;
    this.#scale = Math.min(scaleX, scaleY);
    canvas.style.transform       = `scale(${this.#scale})`;
    canvas.style.transformOrigin = 'top left';
  });
  observer.observe(canvas.parentElement);
}
```
- [ ] Expor `get scaleRatio()` — usado pelo InputSystem para ajustar coordenadas de touch
- [ ] Atualizar `InputSystem.bindElement` para dividir coordenadas de touch pelo `scaleRatio`
- [ ] Testar redimensionamento: canvas deve manter proporção 680×480 em qualquer tamanho de janela
- [ ] Verificar que coordenadas de touch alinham com posição visual dos botões

---

## Etapa 2.4 — Web Audio API — Sons procedurais

**Arquivo:** `src/audio/AudioManager.js`
**Duração estimada:** 60 min

**O que fazer:**
- [ ] Implementar `init()` — cria `AudioContext` na primeira interação
- [ ] Criar `#masterGain` para controle de mute global
- [ ] Implementar `playShoot()` — oscilador descendente ~150ms
- [ ] Implementar `playExplosion(tier)` — ruído branco filtrado por tier
- [ ] Implementar `playThrust()` — **único nó** com gain modulado, não criar por frame
- [ ] Implementar `playShield()` — pulso 150ms
- [ ] Implementar `playLevelUp()` — 4 notas ascendentes
- [ ] Implementar `playGameOver()` — tom descendente 1.2s
- [ ] Implementar `setMuted(v)` via `masterGain.gain`
- [ ] Tratar `AudioContext` indisponível silenciosamente

**Atenção crítica:** `playThrust()` é chamado todo frame enquanto propulsiona. Usar um único `OscillatorNode` persistente com `gain` que vai de 0 a 0.08 ao ativar e de 0.08 a 0 ao desativar.

---

## Etapa 2.5 — Integrar AudioManager no Game.js

**Arquivo:** `src/Game.js`
**Duração estimada:** 20 min

**O que fazer:**
- [ ] `audio.init()` no `start()` (após interação do usuário)
- [ ] `audio.playShoot()` ao criar bala
- [ ] `audio.playThrust()` / parar thrust quando `ship.thrusting` muda de estado
- [ ] `audio.playExplosion(tier)` ao destruir asteroide
- [ ] `audio.playShield()` ao escudo absorver colisão
- [ ] `audio.playLevelUp()` ao avançar nível
- [ ] `audio.playGameOver()` no `#gameOver()`
- [ ] Checar `isPressed('mute')` no loop → `audio.setMuted(!audio.isMuted)`

---

## Etapa 2.6 — ScoreStore com localStorage + Firebase (D5)

**Arquivo:** `src/storage/ScoreStore.js`
**Duração estimada:** 60 min

Esta é a etapa mais complexa da Fase 2 pela dupla camada local/online.

**O que fazer:**
- [ ] Manter `getHi()` e `saveHi()` no localStorage (funciona offline)
- [ ] Implementar `getLeaderboard()` — lê do Firebase com fallback para localStorage
- [ ] Implementar `saveToLeaderboard({ name, score, level })` — salva em ambos:
```js
async saveToLeaderboard(entry) {
  // 1. salvar localmente sempre
  this.#saveLocal(entry);
  // 2. tentar salvar no Firebase (sem bloquear)
  try {
    await push(ref(db, 'leaderboard'), {
      ...entry,
      date: new Date().toISOString(),
    });
  } catch (e) {
    console.warn('Firebase indisponível, score salvo apenas localmente');
  }
}
```
- [ ] Implementar `getOnlineLeaderboard()` — retorna top 10 do Firebase, ordenado por score
- [ ] Tratar `localStorage` indisponível com fallback em memória
- [ ] Tratar Firebase offline graciosamente (catch silencioso)

**Teste de validação:**
```js
const store = new ScoreStore();
await store.saveToLeaderboard({ name: 'AAA', score: 1000, level: 3 });
const board = await store.getOnlineLeaderboard();
console.assert(board.length > 0);
```

---

## Etapa 2.7 — Integrar ScoreStore no Game.js

**Arquivo:** `src/Game.js`
**Duração estimada:** 15 min

**O que fazer:**
- [ ] Carregar `hi` do `ScoreStore.getHi()` no `init()`
- [ ] No `#gameOver()`, chamar `await store.saveToLeaderboard(...)` (sem bloquear o game over)
- [ ] Exibir top 3 do leaderboard na tela de game over (buscar do Firebase ou localStorage)
- [ ] Atualizar `hi` em tempo real durante o jogo

---

## Etapa 2.8 — Botões mobile completos

**Arquivos:** `index.html`, `src/systems/InputSystem.js`, `asteroids_game.css`
**Duração estimada:** 30 min

**O que fazer:**
- [ ] Confirmar botões no HTML: `btnLeft`, `btnRight`, `btnThrust`, `btnFire`, `btnShield`, `btnHyperspace`
- [ ] Confirmar que `InputSystem.bindElement` usa o `scaleRatio` do Renderer para ajuste de offset (D4)
- [ ] Testar touch no mobile real ou DevTools (modo device)
- [ ] Ajustar CSS para não obstruir canvas em telas pequenas (max-width 480px)
- [ ] Confirmar `aria-label` em todos os botões mobile

---

## ✅ Critério de Conclusão da Fase 2

- [ ] Gráficos nítidos em tela Retina
- [ ] Canvas escala proporcionalmente ao redimensionar janela
- [ ] Coordenadas de touch alinham com botões após redimensionamento
- [ ] Sons tocam em todas as ações
- [ ] Botão mudo (`M`) funcional
- [ ] Recorde salvo ao fechar e reabrir a aba (localStorage)
- [ ] Score salvo no Firebase Realtime DB
- [ ] Leaderboard online carrega na tela de game over
- [ ] Fallback gracioso quando Firebase está offline
- [ ] Todos os botões mobile funcionam no touch

---

## Etapa 2.1 — Delta Time preciso em todas as entidades

**Arquivos:** `Ship.js`, `Asteroid.js`, `Bullet.js`, `Particle.js`
**Duração estimada:** 45 min

O `dt` já existe na `Game.loop`, mas precisa ser passado e aplicado corretamente em cada entidade.

**O que fazer:**
- [ ] `Ship.update(dt, input)` — multiplicar `SHIP_THRUST` e `SHIP_TURN_SPEED` por `dt`
- [ ] `Asteroid.update(dt)` — multiplicar `vx/vy` e `rotSpeed` por `dt`
- [ ] `Bullet.update(dt)` — multiplicar `vx/vy` por `dt`; usar `life -= dt * 60` para manter ~55 frames de vida em 60fps
- [ ] `Particle.update(dt)` — multiplicar `PARTICLE_DECAY` e `PARTICLE_DRAG` por `dt`
- [ ] Retestar o jogo — velocidades devem parecer iguais visualmente em 60Hz e 120Hz

**Atenção:** A fricção `SHIP_DRAG` deve ser aplicada como `vx *= Math.pow(SHIP_DRAG, dt * 60)` para ser frame-rate independent.

---

## Etapa 2.2 — HiDPI (Retina / Alta densidade)

**Arquivo:** `src/render/Renderer.js`
**Duração estimada:** 20 min

**O que fazer:**
- [ ] Ler `window.devicePixelRatio` no `init()`
- [ ] Multiplicar `canvas.width` e `canvas.height` pelo DPR
- [ ] Aplicar `ctx.scale(dpr, dpr)` para manter coordenadas lógicas
- [ ] Manter `canvas.style.width/height` em `W/H` pixels CSS

**Teste de validação:**
Em um Mac com Retina ou Chrome com zoom >100%, o canvas deve ficar nítido sem pixelização.

---

## Etapa 2.3 — Canvas responsivo com ResizeObserver

**Arquivo:** `src/render/Renderer.js`
**Duração estimada:** 30 min

**O que fazer:**
- [ ] Implementar `#setupResize(canvas)` usando `ResizeObserver`
- [ ] Calcular o `scale` para caber o canvas `W×H` no container mantendo proporção
- [ ] Aplicar via `canvas.style.transform = scale(s)`
- [ ] Calcular e expor `offsetX` e `offsetY` para o InputSystem ajustar coordenadas de touch
- [ ] Verificar que o jogo não distorce em telas ultra-wide

---

## Etapa 2.4 — Web Audio API — Sons procedurais

**Arquivo:** `src/audio/AudioManager.js`
**Duração estimada:** 60 min

**O que fazer:**
- [ ] Implementar `init()` — cria `AudioContext` na primeira interação do usuário
- [ ] Implementar `playShoot()` — oscilador descendente ~150ms
- [ ] Implementar `playExplosion(tier)` — ruído branco filtrado com duração por tier
- [ ] Implementar `playThrust()` — nó de ruído contínuo (criar/desligar, não criar a cada frame)
- [ ] Implementar `playShield()` — pulso de 150ms
- [ ] Implementar `playLevelUp()` — sequência de 4 notas
- [ ] Implementar `playGameOver()` — tom descendente 1.2s
- [ ] Implementar `setMuted(v)` via `masterGain`
- [ ] Tratar `AudioContext` indisponível silenciosamente

**Atenção crítica:** `playThrust()` é chamado todo frame enquanto propulsiona.
Criar um oscilador por frame vai crashar o jogo. Use um único nó com `gain` modulado.

---

## Etapa 2.5 — Integrar AudioManager no Game.js

**Arquivo:** `src/Game.js`
**Duração estimada:** 20 min

**O que fazer:**
- [ ] Chamar `audio.init()` no `start()` (após interação do usuário)
- [ ] Chamar `audio.playShoot()` ao criar uma bala
- [ ] Chamar `audio.playThrust()` quando `ship.thrusting` (apenas uma vez ao ativar, não por frame)
- [ ] Chamar `audio.playExplosion(tier)` ao destruir asteroide
- [ ] Chamar `audio.playShield()` ao escudo absorver colisão
- [ ] Chamar `audio.playLevelUp()` ao avançar nível
- [ ] Chamar `audio.playGameOver()` no `#gameOver()`
- [ ] Adicionar botão de mudo (tecla `M`) no InputSystem

---

## Etapa 2.6 — ScoreStore com localStorage

**Arquivo:** `src/storage/ScoreStore.js`
**Duração estimada:** 20 min

**O que fazer:**
- [ ] Implementar `getHi()` — lê `localStorage` com fallback para `0`
- [ ] Implementar `saveHi(score)` — salva apenas se for novo recorde
- [ ] Implementar `getLeaderboard()` — parse do JSON com try/catch
- [ ] Implementar `saveToLeaderboard({ name, score, level })` — insere, ordena, limita a 10
- [ ] Tratar `localStorage` indisponível (modo privado) com fallback em memória

**Teste de validação:**
```js
const store = new ScoreStore();
store.saveToLeaderboard({ name: 'AAA', score: 1000, level: 3 });
const board = store.getLeaderboard();
console.assert(board[0].score === 1000);
console.assert(store.getHi() === 1000);
```

---

## Etapa 2.7 — Integrar ScoreStore no Game.js

**Arquivo:** `src/Game.js`
**Duração estimada:** 15 min

**O que fazer:**
- [ ] Carregar `hi` do `ScoreStore` no `init()`
- [ ] Salvar no leaderboard no `#gameOver()`
- [ ] Atualizar `hi` em tempo real durante o jogo

---

## Etapa 2.8 — Botões mobile completos

**Arquivos:** `index.html`, `src/systems/InputSystem.js`, `asteroids_game.css`
**Duração estimada:** 30 min

**O que fazer:**
- [ ] Confirmar que `index.html` tem botões para: left, right, thrust, fire, shield
- [ ] Confirmar que `InputSystem.bindElement` está sendo chamado para todos no `Game.js`
- [ ] Testar touch no mobile real ou DevTools (modo device)
- [ ] Ajustar CSS dos botões para não obstruir o canvas em telas pequenas
- [ ] Adicionar `aria-label` em cada botão

---

## ✅ Critério de Conclusão da Fase 2

- [ ] Gráficos nítidos em tela Retina (sem pixelização)
- [ ] Canvas escala proporcionalmente ao redimensionar a janela
- [ ] Sons tocam em todas as ações (tiro, explosão, propulsão, level up, game over)
- [ ] Recorde persiste ao fechar e reabrir a aba
- [ ] Todos os botões mobile funcionam no touch
- [ ] Botão de mudo funcional (tecla `M`)
