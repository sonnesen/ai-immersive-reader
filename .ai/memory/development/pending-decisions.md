# Pending Decisions

- Validação humana no Brave: `manual-validation.md` (10 itens pendentes; inclui Brave no Windows + Ollama no WSL).
- Publicação do repositório: decidir sobre o e-mail e o nome do autor nos commits. Ao publicar, ativar a proteção da `master`, secret scanning, Dependabot e o relatório privado de vulnerabilidades (citado no `SECURITY.md`).
- `eval:harness` fora do MVP (sem runtime customizado de agentes).
- Reavaliar iframes (`all_frames`) e seleção sem teclado.
- Avaliação qualitativa (adequação/fluência) e comparação `qwen3:8b` × `phi4:14b` com `EVAL_MODEL` (revisar ADR-0001 se necessário).
- Backlog baixo do reviewer: `destroy()`/limpeza de listeners e `event.isTrusted` na UI; detecção de idioma por stopwords é aproximada; os evals têm só 3 casos de injeção (amostra pequena).
- Backlog baixo da auditoria de 2026-12-07: `.catch` no `keepAlive(...).then(sendResponse)` (`src/platform/messaging.ts`); `as HTMLInputElement` sem checagem em `src/entrypoints/options/main.ts`; página de opções sem testes; `@types/node` 26 com Node 24 (`.nvmrc`) e `engines: >=22`.
