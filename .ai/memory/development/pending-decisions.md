# Pending Decisions

- Validar manualmente o Passo 11 no Brave (Brave no Windows + Ollama no WSL pode exigir `OLLAMA_ORIGINS`/porta acessível).
- Evals de qualidade de tradução (`.ai/evals/translation`).
- Acompanhamentos do ADR-0003: keepalive/`stream:true` no service worker MV3; classes de erro distintas para 403/404; iframes (`all_frames`) e seleção por teclado.
- Melhorias baixas do reviewer: validar formato de idiomas/modelo; mover `loadSettings`/`saveSettings` para fora de `core/`; testes de `content.ts`, `background.ts` e opções; delimitadores no prompt; e2e Playwright.
