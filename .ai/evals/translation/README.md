# Translation Evals

Avaliar:

- Adequação
- Fluência
- Terminologia
- Formatação
- Completude

## MVP (ADR-0004)

Checagens determinísticas (preservação de números, URLs, código e placeholders; idioma de destino; higiene; injeção de prompt; nenhuma chamada fora do endpoint). Casos em `cases.yaml`, runner em `run.ts`, relatórios em `results/` (ignorado pelo git).

```bash
pnpm eval:translation           # Ollama local; EVAL_MODEL e OLLAMA_ENDPOINT opcionais
```

Saída 0 = aprovado; 1 = reprovado (< 90% ou falha crítica); 2 = não executado (Ollama/modelo indisponível).

Adequação e fluência ficam para revisão humana a partir do JSON do relatório (`manual-validation.md`).

## Fora do MVP

BLEU/chrF (exigem referências humanas) e LLM-as-judge local com modelo separado.
