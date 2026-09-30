
- `biome migrate` pode converter regras para `"preset": "none"` (linter sem regras); conferir que o lint realmente acusa algo. Excluir `.claude` do Biome.
- Content script não deve chamar o Ollama; só o background faz `fetch` (ADR-0003).
