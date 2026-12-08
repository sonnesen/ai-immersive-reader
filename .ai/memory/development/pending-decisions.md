# Pending Decisions

- Validação humana no Brave: `manual-validation.md` (10 itens pendentes; inclui Brave no Windows + Ollama no WSL).
- Exigir o check `e2e` na proteção da `master` depois de mais execuções estáveis (5 seguidas verdes até 2026-12-08).
- Versão mínima do Node: `engines.node` e README dizem `>=22`; `.nvmrc`, CI e `@types/node` estão no 24.
- Dependabot para as dependências npm (hoje só as GitHub Actions são atualizadas).
- Renomear o repositório para `loopback-translate` (muda o caminho local; renomear a pasta muda o ID da extensão carregada sem empacotar).
- `eval:harness` fora do MVP (sem runtime customizado de agentes).
- Reavaliar iframes (`all_frames`) e seleção sem teclado.
- Avaliação qualitativa (adequação/fluência) e comparação `qwen3:8b` × `phi4:14b` com `EVAL_MODEL` (revisar ADR-0001 se necessário).
- Backlog baixo do reviewer: `destroy()`/limpeza de listeners e `event.isTrusted` na UI; detecção de idioma por stopwords é aproximada; os evals têm só 3 casos de injeção (amostra pequena).
- Backlog baixo: `browser.runtime.openOptionsPage()` sem tratamento de rejeição em `src/entrypoints/popup/main.ts`.
