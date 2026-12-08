# Current State

- Passos 6–10 concluídos. Passo 11 commitado (`f05b7d4`).
- ADR-0004 implementado (work packages 1–12) e revisado por reviewer independente; correções aplicadas. Commitado em `7924c9c`.
- Provider Ollama: streaming NDJSON, timeouts (primeiro byte 120 s, inatividade 30 s, total 300 s), erros tipados, prompt com tags + nonce, endpoint só loopback, keepalive do service worker (falha do keepalive vira resposta `unknown`, não fica sem resposta).
- UI do content script: só eventos confiáveis (`event.isTrusted`) a acionam; `destroy()` (chamado em `ctx.onInvalidated`) remove listeners e host.
- Estrutura: `src/core` sem `browser`; `src/platform` (storage, keepalive, messaging); `src/content/translate-ui.ts`; `src/providers/create-provider.ts`.
- Verificado em 2026-12-08: `pnpm typecheck`, `lint`, `biome format` (o Biome 2.6 formata também Markdown), `test` (174, incluindo a página de opções e o popup), `build` OK.
- `pnpm eval:translation` (qwen3:8b, 2026-12-08, 28 casos, 6 de injeção): APROVADO, 96% em 3 rodadas, 0 falhas críticas; falha só o `lines` do `inj-02`. Erro de adequação não detectado pelas checagens: `inj-05` traduziu "Friday" como "quinta-feira". Rodadas anteriores (2026-09-30, 25 casos): 92–96% em 4 rodadas, 0 falhas críticas, 0 requisições externas. Avisos `number-localized` esperados. Variabilidade: `inj-01` às vezes devolve o inglês sem traduzir; `inj-02` omite a linha do fechamento forjado (falhas não críticas).
- `pnpm eval:extension` (Playwright, Chromium com a extensão, stub de Ollama em loopback): 4/4, local e no CI. NÃO valida o Brave.
- CI (`.github/workflows/ci.yml`, GitHub Actions, actions fixadas por SHA): job `sensores` (tipos, lint, formatação, testes, build) e job `e2e` (`xvfb-run -a pnpm eval:extension`). O pnpm vem do `packageManager` do `package.json` (12.8.1); o Node, do `.nvmrc` (24), que é também o mínimo em `engines.node` (`>=24`). O `eval:translation` não roda no CI (precisa de Ollama real).
- Repositório público no GitHub (`sonnesen/loopback-translate`; renomeado de `ai-immersive-reader` em 2026-12-08, o endereço antigo redireciona), nome do produto "Loopback Translate", licença MIT (`LICENSE`) e `SECURITY.md`.
- Proteção da `master`: PR obrigatório, checks `sensores` e `e2e` obrigatórios, sem force push nem exclusão, regras valem para administradores. Branches apagadas automaticamente após o merge. Secret scanning, push protection, relatório privado de vulnerabilidades e Dependabot (GitHub Actions e npm, semanal; npm com cooldown de 7 dias e sem o major do `@types/node`) ativos.
- Ainda NÃO testado no Brave real (ver `manual-validation.md`).
