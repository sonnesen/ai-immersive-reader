# Manual Validation

Itens que exigem uma pessoa. Agentes nunca marcam item como `ok`. Campos por execução: data, ambiente (Brave, versão, SO, Ollama, modelo), resultado (`pendente`/`ok`/`falhou`), executor.

| # | Item | Resultado |
|---|------|-----------|
| 1 | Instalar o build (`.output/chrome-mv3`) no Brave | pendente |
| 2 | Traduzir um parágrafo em página real | pendente |
| 3 | Erro 403 sem `OLLAMA_ORIGINS` (mensagem orienta a configurar) | pendente |
| 4 | Modelo ausente (mensagem `ollama pull`) | pendente |
| 5 | Ollama parado (mensagem de indisponível) | pendente |
| 6 | Texto com 4000+ caracteres (aviso de truncamento) | pendente |
| 7 | Seleção por teclado (Shift+setas) | pendente |
| 8 | Aba de rede sem tráfego fora de localhost/127.0.0.1 | pendente |
| 9 | Brave no Windows alcançando Ollama no WSL | pendente |
| 10 | Avaliação qualitativa (adequação e fluência) de amostras do relatório de evals | pendente |

## Observações (não substituem os itens acima)

- 2026-09-30: `pnpm eval:extension` passou 4/4 no Chromium do Playwright (proxy, não o Brave), com stub de Ollama. Itens 1–9 continuam `pendente` para execução humana no Brave.
