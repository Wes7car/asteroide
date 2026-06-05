# ✅ Checklist Geral de Progresso

Marque cada item conforme for concluindo.
Este arquivo é seu painel de controle do projeto.

---

## 🎯 Decisões (fazer antes de qualquer código)

- [x] D1 — ✅ Vite como bundler
- [x] D2 — ✅ Circular na Fase 1+2, SAT híbrido na Fase 3
- [x] D3 — ✅ Web Audio API procedural (Tone.js no futuro)
- [x] D4 — ✅ ResizeObserver + scale CSS
- [x] D5 — ✅ Firebase Realtime DB (localStorage como fallback offline)
- [x] D6 — ✅ Botões agora, joystick híbrido na Fase 3
- [x] D7 — ✅ Dois tipos de Saucer (large + small)
- [x] D8 — ✅ 3 power-ups com POWER_UP_REGISTRY extensível

---

## 🔴 Fase 1 — Base Funcional

### Configuração do Ambiente
- [x] 1.0 Vite instalado e rodando (`npm run dev` funciona)
- [x] 1.0 `package.json` criado
- [x] 1.0 `vite.config.js` configurado (porta 3001)
- [x] 1.0 `.gitignore` com `dist/`, `node_modules/`, `.env`
- [x] 1.0 `.env.example` com chaves Firebase vazias

### Módulos de Constantes e Entidades
- [x] 1.1 `src/constants.js` — magic numbers + `USE_SAT=false` + `MAX_LIVES=5` + `POWER_UP_REGISTRY`
- [x] 1.2 `src/entities/Bullet.js` — movimento dt-correto, wrap, isExpired
- [x] 1.3 `src/entities/Particle.js` — pool-ready com reset()
- [x] 1.4 `src/entities/Asteroid.js` — split, tier, scoreValue, movimento dt-correto
- [x] 1.5 `src/entities/Ship.js` — física dt-correta (drag, thrust, rotação), escudo, hyperspace, tiro

### Sistemas
- [x] 1.6 `src/systems/InputSystem.js` — teclado + touch + ações mute/pause/hyperspace
- [x] 1.7 `src/systems/PhysicsSystem.js` — wrap
- [x] 1.8 `src/systems/CollisionSystem.js` — circular + estrutura SAT preparada com USE_SAT flag
- [x] 1.9 `src/systems/ParticleSystem.js` — object pool de 500

### Renderização
- [x] 1.10 `src/render/StarField.js` — fundo de estrelas
- [x] 1.11 `src/render/ShipRenderer.js` — nave, chama, escudo, piscar
- [x] 1.11 `src/render/AsteroidRenderer.js` — cor por tier
- [x] 1.11 `src/render/HUDRenderer.js` — barra de escudo com cor dinâmica
- [x] 1.12 `src/render/Renderer.js` — HiDPI + orquestra o frame

### UI e Game Principal
- [x] 1.13 `src/ui/OverlayManager.js` — menu, pausa, game over (sem innerHTML)
- [x] 1.14 `src/ui/HUDElement.js` — score, lives, level, hi
- [x] 1.15 `src/Game.js` — máquina de estados + game loop dt-correto + mute + pausa
- [x] 1.16 `src/main.js` e `index.html` — entry point com aria-label e btnHyperspace

### Validação da Fase 1
- [x] `npm run build` gera `dist/` sem erros (33 módulos)
- [ ] Nave se move, gira, propulsiona *(validar no browser)*
- [ ] Balas funcionam com cooldown e limite *(validar no browser)*
- [ ] Asteroides quebram em fragmentos *(validar no browser)*
- [ ] Score atualiza ao destruir asteroides *(validar no browser)*
- [ ] Escudo drena e regenera *(validar no browser)*
- [ ] Hyperspace teletransporta *(validar no browser)*
- [ ] Invencibilidade pisca a nave *(validar no browser)*
- [ ] Game over ao perder 3 vidas *(validar no browser)*
- [ ] Próximo nível ao limpar tela *(validar no browser)*
- [ ] HUD completo visível *(validar no browser)*

---

## 🟡 Fase 2 — Melhorias Técnicas

- [x] 2.0 Projeto Firebase — `firebase.js` + `ScoreStore` dual-layer já prontos
- [x] 2.0 `.env.example` com chaves Firebase *(preencher .env com chaves reais para ativar)*
- [x] 2.1 Delta time em `Particle.js` (`Math.pow` para drag, `scale = dt * 60`)
- [x] 2.1 Delta time em `Ship.js` (thrust, rotação, drag frame-rate independent)
- [x] 2.1 Delta time em `Asteroid.js` (movimento e rotação)
- [x] 2.1 Delta time em `Bullet.js` (`life -= dt * 60`)
- [x] 2.2 HiDPI — `Renderer.init()` com `devicePixelRatio`
- [x] 2.3 Canvas responsivo — `ResizeObserver` + `scaleRatio` + `touchOffsetX/Y`
- [x] 2.4 `AudioManager` reescrito com `#masterGain` e thrust como nó persistente
- [x] 2.5 `Game.js` — thrust dispara `setThrust()` apenas quando estado muda
- [x] 2.5 `Game.js` — mute, pausa param o thrust corretamente
- [x] 2.6 `ScoreStore` — localStorage + Firebase dual-layer (já estava feito)
- [x] 2.7 `Game.js` — game over assíncrono, leaderboard top 3 no overlay
- [x] 2.7 Vida extra a cada `EXTRA_LIFE_THRESHOLD` (10.000 pts), máx `MAX_LIVES` (5)
- [x] 2.8 CSS mobile responsivo — `flex-wrap`, media queries 720px e 400px
- [x] 2.8 `touch-action: none` nos botões, `overflow: hidden` no body
- [x] `npm run build` — 33 módulos, zero erros

### Validação da Fase 2 *(validar no browser)*
- [ ] Gráficos nítidos em Retina / zoom do browser
- [ ] Canvas escala proporcionalmente ao redimensionar
- [ ] Sons tocam: tiro, explosão (3 tiers), propulsão, escudo, level up, game over
- [ ] Propulsão: som continua enquanto ↑ pressionado, para ao soltar
- [ ] Tecla M alterna mute (sem clique abrupto)
- [ ] Leaderboard top 3 exibido na tela de game over
- [ ] Hi-score persiste ao fechar e reabrir aba
- [ ] Vida extra concedida ao atingir 10.000 pts
- [ ] Botões mobile visíveis em viewport <720px
- [ ] Botões mobile responsivos ao touch

---

## 🟢 Fase 3 — Novos Recursos de Gameplay

- [ ] 3.1 Pausa com ESC / P
- [ ] 3.2 `src/entities/Saucer.js` — dois tipos (`large` e `small`)
- [ ] 3.2 `src/render/SaucerRenderer.js` — visual diferente por tipo
- [ ] 3.2 Saucer large: tiro aleatório, spawn no nível 3
- [ ] 3.2 Saucer small: mira na nave com offset, spawn no nível 5
- [ ] 3.2 Projéteis do Saucer com flag `fromSaucer = true`
- [ ] 3.3 `src/entities/PowerUp.js` — usa `POWER_UP_REGISTRY`
- [ ] 3.3 `src/render/PowerUpRenderer.js` — círculo pulsante por cor do registry
- [ ] 3.3 3 tipos funcionando: `double_shot`, `shield_boost`, `extra_life`
- [ ] 3.3 `Ship.shoot()` retorna 2 balas quando `double_shot` ativo
- [ ] 3.4 Vida extra a cada 10.000 pts (máx 5)
- [ ] 3.5 Mensagem de transição de nível (2s bloqueando input)
- [ ] 3.6 Leaderboard com entrada de nome (3 letras)
- [ ] 3.7 `src/ui/VirtualJoystick.js` *(opcional — D6 Fase 3)*
- [ ] 3.8 Colisão SAT via `USE_SAT = true` em `constants.js` *(opcional — D2 Fase 3)*
- [ ] 3.9 Acessibilidade: `aria-live`, foco de teclado, botões acessíveis

### Validação da Fase 3
- [ ] ESC pausa e retoma o jogo
- [ ] OVNI grande aparece no nível 3 com tiro aleatório
- [ ] OVNI pequeno aparece no nível 5 mirando na nave
- [ ] Ambos os Saucers valem pontos diferentes
- [ ] Power-up dropa de asteroide grande (25% de chance)
- [ ] Tiro duplo funciona por 8s
- [ ] Boost de escudo restaura energia
- [ ] Vida extra a cada 10.000 pts
- [ ] Transição de nível bloqueia jogo por 2s
- [ ] Score entra no leaderboard do Firebase
- [ ] Leaderboard exibido no game over

---

## 📊 Progresso Geral

| Fase | Etapas | Concluídas | % |
|---|---|---|---|
| Decisões | 8 | 8 | 100% ✅ |
| Fase 1 | 17 | 0 | 0% |
| Fase 2 | 9 | 0 | 0% |
| Fase 3 | 9 | 0 | 0% |
| **Total** | **43** | **8** | **19%** |

*Atualize manualmente ao concluir cada etapa.*

---

## 🐛 Bugs Conhecidos

| # | Descrição | Fase | Status |
|---|---|---|---|
| — | *(nenhum registrado)* | — | — |

*Adicione aqui qualquer bug encontrado durante o desenvolvimento.*
