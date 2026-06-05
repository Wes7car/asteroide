# 🟢 Fase 3 — Novos Recursos de Gameplay

**Objetivo:** Expandir o jogo com features que não existem no original.
Cada etapa é **independente** — pode ser implementada em qualquer ordem dentro da fase.

**Pré-requisito:** Fase 2 concluída. Responder D6, D7 e D8 em `01-decisoes.md`.

---

## Etapa 3.1 — Pausa com tecla ESC

**Arquivos:** `src/Game.js`, `src/systems/InputSystem.js`, `src/ui/OverlayManager.js`
**Duração estimada:** 30 min
**Prioridade:** Alta — melhoria de UX básica

**O que fazer:**
- [ ] Mapear `Escape` e `KeyP` à ação `pause` no InputSystem
- [ ] No `Game.#loop`, verificar `isPressed('pause')` fora do bloco de update
- [ ] Implementar transição `PLAYING → PAUSED → PLAYING`
- [ ] `OverlayManager.showPause()` — tela com botão continuar
- [ ] Ao pausar, mover foco do teclado para o botão Continuar
- [ ] O loop de render deve continuar (para exibir o overlay) mas `#update` deve parar

---

## Etapa 3.2 — Inimigo Saucer — Dois Tipos (D7)

**Arquivo:** `src/entities/Saucer.js` (criar novo), `src/render/SaucerRenderer.js` (criar novo)
**Duração estimada:** 120 min
**Prioridade:** Alta — feature clássica, decisão D7 = C (dois tipos)

### Dois tipos de Saucer (fidelidade ao clássico de arcade):

| Tipo | Tamanho | Velocidade | Precisão de mira | Pontos | Aparece a partir do |
|---|---|---|---|---|---|
| `large` | Grande (~40px) | Lenta | Aleatória (não mira na nave) | 200 pts | Nível 3 |
| `small` | Pequeno (~20px) | Rápida | Mira na nave com leve offset | 1000 pts | Nível 5 |

**O que fazer:**
- [ ] Criar classe `Saucer` com parâmetro `type: 'large' | 'small'`
- [ ] Saucer grande: move em linha reta horizontal, muda direção vertical aleatoriamente a cada 2–4s; tiro em direção aleatória
- [ ] Saucer pequeno: move em linha reta com mudanças de direção mais frequentes; tiro mirando na nave com `±15°` de imprecisão
- [ ] Ambos: wrap de posição, auto-desaparece após 15s, spawn em borda aleatória
- [ ] Projéteis do Saucer: mesma classe `Bullet` com flag `fromSaucer = true`
- [ ] `SaucerRenderer`: desenhar elipse estilizada com dois "cabines" superpostas; cor diferente por tipo (grande = cinza, pequeno = vermelho)
- [ ] Integrar spawn no `Game.#update`:
  - Nível 3+: chance de spawnar `large` a cada segundo
  - Nível 5+: chance de spawnar `small` (probabilidade menor)
  - Nunca dois Saucers simultâneos
- [ ] Integrar `checkBulletsVsSaucer` no CollisionSystem
- [ ] Integrar `checkSaucerBulletsVsShip` no CollisionSystem

**Novo arquivo:** `src/entities/Saucer.js`
**Novo arquivo:** `src/render/SaucerRenderer.js`

---

## Etapa 3.3 — Sistema de Power-Ups extensível (D8)

**Arquivo:** `src/entities/PowerUp.js` (criar novo), `src/render/PowerUpRenderer.js` (criar novo)
**Duração estimada:** 90 min
**Prioridade:** Média

O sistema usa o `POWER_UP_REGISTRY` de `constants.js`, então adicionar novos tipos no futuro é só adicionar uma entrada no registry — sem alterar `PowerUp.js` ou `Game.js`.

**O que fazer:**
- [ ] Criar classe `PowerUp` que recebe `type` e lê propriedades do `POWER_UP_REGISTRY`:
```js
export class PowerUp {
  constructor(x, y, type) {
    this.x     = x;
    this.y     = y;
    this.type  = type;
    this.timer = 10; // segundos até expirar
    this.pulse = 0;  // animação de pulso
    const def  = POWER_UP_REGISTRY[type];
    this.color = def.color;
    this.label = def.label;
  }
}
```
- [ ] Implementar `update(dt)` — decrementa `timer` e anima `pulse`
- [ ] Getter `isExpired` — `timer <= 0`
- [ ] `PowerUpRenderer`: círculo pulsante com ícone/letra do tipo; cor do registry
- [ ] No `Game.#destroyAsteroid(a)`: 25% de chance de spawnar `PowerUp` se `tier === 'large'`, tipo sorteado aleatoriamente do registry
- [ ] Implementar `checkShipVsPowerUp(ship, powerUp)` no `CollisionSystem`
- [ ] Implementar efeitos no `Game`:
  - `double_shot` → `ship.activePowerUp = 'double_shot'`, `ship.powerUpTimer = 8`
  - `shield_boost` → `ship.shieldEnergy = SHIELD_MAX`
  - `extra_life`  → `lives = Math.min(lives + 1, MAX_LIVES)`
- [ ] `HUDElement` exibe tipo ativo e barra de tempo restante
- [ ] `Ship.shoot()` verifica `activePowerUp === 'double_shot'` → retorna array de 2 balas

**Para adicionar o tipo "míssil teleguiado" no futuro (D8 opção B):**
```js
// constants.js — só adicionar esta linha:
homing_missile: { duration: 15, color: '#f80', label: 'MÍSSIL' },
```
E implementar a lógica do míssil em `Bullet.js` com flag `homing`.

**Novos arquivos:** `src/entities/PowerUp.js`, `src/render/PowerUpRenderer.js`

---

## Etapa 3.4 — Vidas extras por pontuação

**Arquivo:** `src/Game.js`
**Duração estimada:** 20 min
**Prioridade:** Alta — mecânica clássica

**O que fazer:**
- [ ] Rastrear `#lastExtraLifeThreshold` no Game
- [ ] Ao atualizar score, verificar se `score >= lastThreshold + 10000`
- [ ] Ao atingir múltiplos de 10.000 pts, conceder +1 vida (máx 5)
- [ ] Tocar som de `playLevelUp()` (ou criar `playExtraLife()`) ao ganhar a vida
- [ ] Exibir flash visual no HUD ao ganhar vida

---

## Etapa 3.5 — Transição de nível com mensagem

**Arquivos:** `src/Game.js`, `src/ui/OverlayManager.js`
**Duração estimada:** 30 min
**Prioridade:** Média — melhora o feedback

**O que fazer:**
- [ ] Ao limpar asteroides, mostrar mensagem "NÍVEL X" por 2 segundos
- [ ] Durante esses 2s: bloquear input, parar colisões, continuar animando partículas
- [ ] Usar estado temporário `LEVEL_UP` na máquina de estados ou um timer simples
- [ ] Após 2s, spawnar novos asteroides e retomar

---

## Etapa 3.6 — Leaderboard com nome do jogador

**Arquivos:** `src/storage/ScoreStore.js`, `src/ui/OverlayManager.js`, `index.html`
**Duração estimada:** 60 min
**Prioridade:** Média

**O que fazer:**
- [ ] Verificar se o score entra no top 10 antes de pedir o nome
- [ ] Criar UI de entrada de 3 letras no overlay de game over
  - Opção simples: `prompt()` nativo do browser
  - Opção melhor: 3 campos de 1 caractere no HTML, navegáveis com setas
- [ ] Salvar com `saveToLeaderboard({ name, score, level })`
- [ ] Exibir top 3 na tela de game over

---

## Etapa 3.7 — Joystick virtual mobile (opcional)

**Arquivos:** `src/ui/VirtualJoystick.js` (criar novo), `index.html`, CSS
**Duração estimada:** 90 min
**Prioridade:** Baixa — melhoria de UX mobile

**Só implementar se optou por D6 = B ou C.**

**O que fazer:**
- [ ] Criar `VirtualJoystick` que captura `touchstart/move/end` em uma área do canvas
- [ ] Converter posição do touch em ângulo e magnitude
- [ ] Mapear ângulo → ação `left`/`right` e magnitude → ação `thrust`
- [ ] Manter os botões de fire e shield separados
- [ ] Ajustar CSS para posicionamento adequado

---

## Etapa 3.8 — Colisão SAT (opcional)

**Arquivo:** `src/systems/CollisionSystem.js`
**Duração estimada:** 90 min
**Prioridade:** Baixa — melhoria de precisão

**Só implementar se optou por D2 = B ou C.**

**O que fazer:**
- [ ] Adicionar flag `USE_SAT` em `constants.js`
- [ ] Implementar `#polygonVsCircle(pts, rot, cx, cy, cr)` usando SAT
- [ ] Usar SAT apenas quando `USE_SAT === true`, circular como fallback
- [ ] Comparar hitboxes visuais no devtools para validar

---

## Etapa 3.9 — Acessibilidade básica

**Arquivos:** `index.html`, `src/ui/OverlayManager.js`, `src/ui/HUDElement.js`
**Duração estimada:** 30 min
**Prioridade:** Média

**O que fazer:**
- [ ] Adicionar `aria-live="polite"` nos elementos DOM de score e lives
- [ ] Adicionar `aria-label` descritivo em todos os botões mobile
- [ ] Garantir que botões do overlay são focáveis e ativados por `Enter`/`Space`
- [ ] Mover foco para o botão correto ao entrar em cada estado (menu, pausa, game over)
- [ ] Botão de mudo (`M`) visível e focável

---

## ✅ Critério de Conclusão da Fase 3

- [ ] Tecla ESC pausa e despausa o jogo
- [ ] OVNI aparece a partir do nível 3 e atira na nave
- [ ] Power-ups dropam de asteroides grandes e têm efeito funcional
- [ ] Vida extra ao atingir 10.000 pts
- [ ] Mensagem de transição entre níveis
- [ ] Leaderboard exibido no game over
- [ ] Todos os botões acessíveis por teclado
