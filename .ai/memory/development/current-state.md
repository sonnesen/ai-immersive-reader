# Current State

- Passos 6–10 concluídos (workflows, evals, runtime, `.ai/`, extensão inicializada).
- Passo 11 implementado e revisado no fluxo do projeto: ADR-0003 (architect), 2 ciclos reviewer/developer, revisão final APROVADA.
- Implementação: `OllamaProvider` (`/api/chat`, `think: false`, `temperature: 0`, timeout 120 s, `redirect: "error"`), endpoint restrito a loopback (`src/core/endpoint.ts`), truncamento e validação no background (`src/core/translate-handler.ts`), content script com Shadow DOM, proteção de race e seleção em input/textarea (senha ignorada), opções e popup.
- Manifest: `permissions: ["storage"]`, `host_permissions` só `localhost` e `127.0.0.1`.
- `pnpm typecheck`, `lint` (Biome `recommended`), `test` (61 testes) e `build` passam.
- Ainda NÃO testado no Brave real (403 por `OLLAMA_ORIGINS`, fetch real, posicionamento do cartão).
- Curl confirmou: Ollama 0.34.1 aceita `Origin: chrome-extension://…`; `think: false` funciona com `qwen3:8b`.
- Sem commit do Passo 11 ainda.
