# 📁 Planejamento — Asteroids Moderno

Este diretório contém todo o planejamento do projeto dividido por tema.
Siga a ordem dos arquivos para não se perder.

---

## Ordem de Leitura

| Arquivo | Conteúdo | Quando ler |
|---|---|---|
| `00-indice.md` | Este índice | Sempre que precisar se orientar |
| `01-decisoes.md` | Questionário de decisões técnicas | **Antes de começar** qualquer fase |
| `02-fase1-base.md` | Passo a passo da Fase 1 — Base funcional | Antes de implementar a Fase 1 |
| `03-fase2-melhorias.md` | Passo a passo da Fase 2 — Melhorias técnicas | Ao concluir a Fase 1 |
| `04-fase3-gameplay.md` | Passo a passo da Fase 3 — Novos recursos | Ao concluir a Fase 2 |
| `05-checklist.md` | Checklist geral de progresso | A qualquer momento para acompanhar |
| `arquitetura.md` | Referência técnica da arquitetura | Consulta durante implementação |

---

## Status das Fases

- [ ] 🔴 Fase 1 — Base Funcional
- [ ] 🟡 Fase 2 — Melhorias Técnicas
- [ ] 🟢 Fase 3 — Novos Recursos de Gameplay

---

## Estrutura de Arquivos do Projeto

```
asteroide/
├── index.html               ← entry point principal
├── asteroids_game.html      ← versão original (referência)
├── asteroids_game.js        ← código original (referência)
├── asteroids_game.css       ← estilos
│
├── src/                     ← código modernizado
│   ├── main.js
│   ├── Game.js
│   ├── constants.js
│   ├── entities/
│   ├── systems/
│   ├── render/
│   ├── ui/
│   ├── audio/
│   └── storage/
│
└── doc/                     ← planejamento (você está aqui)
    ├── 00-indice.md
    ├── 01-decisoes.md
    ├── 02-fase1-base.md
    ├── 03-fase2-melhorias.md
    ├── 04-fase3-gameplay.md
    ├── 05-checklist.md
    └── arquitetura.md
```
