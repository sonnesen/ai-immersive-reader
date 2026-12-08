# Pending Decisions

- Validação humana no Brave: `manual-validation.md` (10 itens pendentes; inclui Brave no Windows + Ollama no WSL).
- Renomear a pasta local para `loopback-translate` (opcional; o repositório no GitHub já foi renomeado). Muda o ID da extensão carregada sem empacotar, e as configurações salvas ficam para trás.
- `eval:harness` fora do MVP (sem runtime customizado de agentes).
- Reavaliar iframes (`all_frames`) e seleção sem teclado.
- Avaliação qualitativa (adequação/fluência) e comparação `qwen3:8b` × `phi4:14b` com `EVAL_MODEL` (revisar ADR-0001 se necessário).
- Backlog baixo do reviewer: `destroy()`/limpeza de listeners e `event.isTrusted` na UI; detecção de idioma por stopwords é aproximada; os evals têm só 3 casos de injeção (amostra pequena).
