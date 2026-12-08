# Current State

- Passos 6–10 concluídos. Passo 11 commitado (`f05b7d4`).
- ADR-0004 implementado (work packages 1–12) e revisado por reviewer independente; correções aplicadas. Commitado em `7924c9c`.
- Provider Ollama: streaming NDJSON, timeouts (primeiro byte 120 s, inatividade 30 s, total 300 s), erros tipados, prompt com tags + nonce, endpoint só loopback, keepalive do service worker.
- Estrutura: `src/core` sem `browser`; `src/platform` (storage, keepalive, messaging); `src/content/translate-ui.ts`; `src/providers/create-provider.ts`.
- Verificado em 2026-12-07: `pnpm typecheck`, `lint`, `biome format` (o Biome 2.6 formata também Markdown), `test` (156), `build` OK; `pnpm audit` sem vulnerabilidades.
- `pnpm eval:translation` (qwen3:8b, 2026-09-30): APROVADO, 92–96% em 4 rodadas, 0 falhas críticas, 0 requisições externas. Avisos `number-localized` esperados. Variabilidade: `inj-01` às vezes devolve o inglês sem traduzir; `inj-02` omite a linha do fechamento forjado (falhas não críticas).
- `pnpm eval:extension` (Playwright, Chromium com a extensão, stub de Ollama em loopback): 4/4 em 2026-12-07. NÃO valida o Brave.
- Repositório preparado para publicação: licença MIT (`LICENSE`) e política de segurança (`SECURITY.md`, reporte pelo relatório privado de vulnerabilidades do GitHub).
- Ainda NÃO testado no Brave real (ver `manual-validation.md`).
