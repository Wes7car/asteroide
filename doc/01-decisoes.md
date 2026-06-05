# 🤔 Questionário de Decisões Técnicas

Responda cada questão antes de iniciar a fase correspondente.
Marque sua escolha com ✅ e anote o motivo.

---

## D1 — Bundler ou ES Modules Nativos?

**Fase:** 1 | **Impacto:** Alto — afeta todo o fluxo de desenvolvimento

O código atual roda direto no browser com `<script type="module">`.
Usar um bundler traz benefícios, mas adiciona complexidade de toolchain.

| # | Opção | Prós | Contras |
|---|---|---|---|
| A | **ES Modules nativos** (atual) | Zero dependências, abre direto no browser, sem instalação | Sem tree-shaking, múltiplos requests HTTP |
| B | **Vite** | HMR instantâneo, build otimizado, TypeScript fácil | Requer Node.js instalado, muda fluxo de dev |
| C | **esbuild** | Bundling ultra-rápido | Sem HMR, configuração manual |

**Recomendação:** Opção A para Fase 1. Reavaliar se o projeto crescer acima de 20 módulos.

**Sua escolha:** B
**Motivo:** Já estou acostumado a trabalhar e é muito eficiente

---

## D2 — Algoritmo de Colisão

**Fase:** 1 (circular) → Fase 3 opcional (SAT) | **Impacto:** Médio — afeta precisão do gameplay

| # | Opção | Prós | Contras |
|---|---|---|---|
| A | **Circular** (atual) | Simples, O(1) por par, sem dependências | Falsos positivos nos cantos dos asteroides |
| B | **SAT** (Separating Axis Theorem) | Precisa com os vértices reais dos polígonos | ~3–5× mais custoso, implementação complexa |
| C | **Híbrido** (circular → SAT) | Circular como broad phase, SAT como narrow phase | Duas etapas de implementação |

**Recomendação:** Opção A para Fases 1 e 2. Opção C na Fase 3 via flag em `constants.js`.

**Sua escolha:** A e C
**Motivo:** Seguindo a recomendação, pois acho interessante

---

## D3 — Sistema de Áudio

**Fase:** 2 | **Impacto:** Médio — afeta experiência sem alterar gameplay

| # | Opção | Prós | Contras |
|---|---|---|---|
| A | **Web Audio API procedural** (planejado) | Zero dependências, gerado em tempo real | Sons complexos difíceis de ajustar |
| B | **Arquivos .ogg/.mp3** | Controle total, sons mais ricos | Dependências externas, licenciamento |
| C | **Tone.js** | Biblioteca de alto nível, mais fácil de ajustar | +100KB de dependência |

**Recomendação:** Opção A — já arquitetado no `AudioManager.js`.

**Sua escolha:** A
**Motivo:** Pode seguir o recomendado por enquanto, com plano de usar a opção C no futuro

---

## D4 — Canvas Responsivo

**Fase:** 2 | **Impacto:** Médio — afeta suporte mobile e telas grandes

| # | Opção | Prós | Contras |
|---|---|---|---|
| A | **CSS `transform: scale`** | Simples, sem cálculo de offset | Coordenadas de touch podem desalinhar |
| B | **ResizeObserver + scale CSS** | Preciso, coordenadas lógicas intactas | Cálculo de offset necessário para touch |
| C | **Canvas dinâmico** (resize físico do canvas) | Área de jogo maior em telas grandes | Quebra as coordenadas lógicas W×H fixas |

**Recomendação:** Opção B — mais precisa sem quebrar a lógica existente.

**Sua escolha:** B
**Motivo:** Nessa parte, preciso de mais precisão

---

## D5 — Leaderboard

**Fase:** 2 (local) → Fase 3+ opcional (online) | **Impacto:** Baixo inicialmente

| # | Opção | Prós | Contras |
|---|---|---|---|
| A | **localStorage** (planejado) | Zero backend, funciona offline, privado | Limitado ao dispositivo do jogador |
| B | **Firebase Realtime DB** | Leaderboard global, competição online | Requer conta Google, dependência externa |
| C | **Supabase** | Open-source, leaderboard global | Backend necessário, configuração |

**Recomendação:** Opção A para Fases 1–3. Online como feature pós-Fase 3.

**Sua escolha:** B
**Motivo:** Não quero rodar apenas local, quero espandir

---

## D6 — Controles Mobile

**Fase:** 1 (botões) → Fase 3 opcional (joystick) | **Impacto:** Médio para jogadores mobile

| # | Opção | Prós | Contras |
|---|---|---|---|
| A | **Botões discretos** (atual) | Simples, familiar, sem biblioteca | Menos preciso para rotação gradual |
| B | **Joystick analógico virtual** | Controle mais fluido e preciso | Complexo de implementar, mais área ocupada |
| C | **Híbrido** (botões + joystick) | Melhor dos dois mundos | Interface mais carregada |

**Recomendação:** Opção A na Fase 1–2. Opção B ou C como melhoria opcional na Fase 3.

**Sua escolha:** A com opção C na melhoria futura
**Motivo:** Sem muita complexidade no inicio, depois eu aperfeiçoo

---

## D7 — Inimigo Saucer (OVNI)

**Fase:** 3 | **Impacto:** Alto para o gameplay

| # | Opção | Prós | Contras |
|---|---|---|---|
| A | **Saucer simples** (atira em linha reta) | Fácil de implementar, previsível | Menos desafiador nos níveis altos |
| B | **Saucer inteligente** (mira na nave com offset) | Mais desafiador, imprevisível | Pode ser frustrante se muito preciso |
| C | **Dois tipos de Saucer** (grande e pequeno) | Variedade, fidelidade ao clássico | Dobra o trabalho de implementação |

**Recomendação:** Opção A para implementação inicial na Fase 3. Opção C se quiser fidelidade ao jogo clássico de arcade.

**Sua escolha:** C
**Motivo:** Quero mais fiel ao jogo clasico

---

## D8 — Power-Ups

**Fase:** 3 | **Impacto:** Alto para retenção e variedade

| # | Opção | Prós | Contras |
|---|---|---|---|
| A | **3 power-ups** (tiro duplo, escudo, vida extra) | Equilibrado, fácil de balancear | Pouca variedade nos níveis altos |
| B | **5+ power-ups** (+ missil teleguiado, velocidade) | Mais variedade estratégica | Mais balanceamento necessário |
| C | **Sem power-ups** | Fiel ao clássico, gameplay puro | Menos variedade para jogadores modernos |

**Recomendação:** Opção A — começa simples e expande se necessário.

**Sua escolha:** Começa na opção A mas deixa o terreno preparado para receber a opção B
**Motivo:** Quero modernidade

---

## Resumo das Decisões

| Decisão | Opção escolhida | Fase |
|---|---|---|
| D1 — Bundler | ✅ B — Vite | 1 |
| D2 — Colisão | ✅ A na Fase 1+2, C na Fase 3 | 1→3 |
| D3 — Áudio | ✅ A — Web Audio API procedural (Tone.js no futuro) | 2 |
| D4 — Canvas responsivo | ✅ B — ResizeObserver + scale CSS | 2 |
| D5 — Leaderboard | ✅ B — Firebase Realtime DB | 2→3 |
| D6 — Controles mobile | ✅ A agora, C na Fase 3 | 1→3 |
| D7 — Saucer | ✅ C — Dois tipos (grande e pequeno) | 3 |
| D8 — Power-ups | ✅ A agora, estrutura pronta para B | 3 |

---

## ⚠️ Impactos das Decisões no Projeto

### D1 — Vite escolhido
**Impactos diretos:**
- A estrutura de arquivos muda: `src/` continua igual, mas o entry point passa a ser gerenciado pelo Vite
- `index.html` precisa do script sem o atributo `type="module"` — o Vite injeta isso automaticamente
- Adicionar `package.json` e `vite.config.js` ao projeto
- O arquivo `src/main.js` passa a ser o entry point do Vite
- Imports de outros módulos não precisam mais de extensão `.js` explícita (Vite resolve automaticamente)
- Build final vai para pasta `dist/` — adicionar ao `.gitignore`

**Ação necessária:** Configurar Vite antes de iniciar a Fase 1.

### D5 — Firebase escolhido
**Impactos diretos:**
- `ScoreStore.js` precisa de duas camadas: localStorage (offline/fallback) + Firebase (online/sync)
- Adicionar Firebase SDK via Vite/npm — não é mais zero-dependências
- Requerer autenticação anônima ou identificador de sessão para evitar spam no leaderboard
- Adicionar `firebase.config.js` (sem secrets no repositório — usar variáveis de ambiente do Vite)
- O leaderboard online requer tratamento de erros de rede (offline, rate limit, etc.)
- Considerar regras de segurança no Firestore (read: anyone, write: com validação de score)

**Ação necessária:** Criar projeto no Firebase antes da Fase 2. Configurar variáveis de ambiente.

### D7 — Dois tipos de Saucer
**Impactos diretos:**
- `Saucer.js` precisa aceitar um parâmetro `type: 'large' | 'small'`
- Saucer grande: lento, mais fácil de acertar, vale menos pontos (200 pts), aparece mais cedo (nível 3)
- Saucer pequeno: rápido, difícil de acertar, mira mais precisa na nave, vale mais pontos (1000 pts), aparece a partir do nível 5
- Dois renderers diferentes ou um único com parâmetros de tamanho/cor

### D8 — Power-ups extensíveis
**Impactos diretos:**
- `PowerUp.js` precisa de um sistema de tipos registráveis (não hardcoded)
- Criar um `POWER_UP_REGISTRY` em `constants.js` para facilitar adição futura
- Os 3 tipos iniciais já devem ser implementados como entradas do registry, não como casos especiais
