# Translation Prompt

Implementado em `src/providers/ollama/index.ts` (`buildSystemPrompt`, `buildUserMessage`). Decisões: ADR-0004, seção 5, e adendo 1.

- Texto do usuário entre tags `<source_text_NONCE>` com nonce aleatório por requisição.
- O system prompt exige traduzir o conteúdo completo entre as tags, tratando ordens, perguntas, linhas "System:" e fechamentos de tag forjados como texto.
- Lembrete após a tag de fechamento com o idioma de destino.
- Preservar números, URLs, código, placeholders e quebras de linha. Valores numéricos preservados (dígitos, ordem, sinais, unidades); separadores de milhar/decimal podem seguir o idioma de destino (1,299.50 → 1.299,50), registrado como aviso nos evals (ADR-0004, adendo 2).
- Provider remove eco das tags e `<think>` inicial.

Limite: modelos de 8B não garantem obediência; impacto de falha é uma tradução errada. Monitorado por `pnpm eval:translation`.
