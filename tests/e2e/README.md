# E2E da extensão

Testes Playwright com o Chromium carregando a extensão real (ADR-0004).
Tudo em loopback: a página de teste e o **stub do Ollama** (NDJSON) sobem em
`127.0.0.1` com porta aleatória; nenhum Ollama real nem rede externa é usado.

## Como rodar

```bash
pnpm exec playwright install chromium   # uma vez (download de ferramenta de desenvolvimento)
pnpm eval:extension                      # = pnpm build:e2e && playwright test
```

- `build:e2e` roda `wxt build --mode e2e` (lê `.env.e2e`, `WXT_E2E=true`) e gera
  `.output/chrome-mv3-e2e` com o shadow root `open`. O build de produção continua `closed`.
- Precisa de ambiente gráfico (`headless: false`): WSLg (`DISPLAY`/`WAYLAND_DISPLAY`)
  ou `xvfb-run -a pnpm eval:extension`.
- `E2E_CHROMIUM_PATH=/caminho/do/chromium` usa um Chromium já instalado em vez do
  baixado pelo Playwright.

## Testes

1. Caminho feliz: traduz, verifica `Origin: chrome-extension://` no stub e registra a latência.
2. Stub responde 403: a UI orienta `OLLAMA_ORIGINS`.
3. Ollama fechado: a UI mostra erro de conexão.
4. Nenhuma requisição fora de `127.0.0.1`/`localhost`.

Isto não valida o Brave (Shields) nem o Ollama real; veja a validação manual.

## Limitação: requisições do service worker

O Playwright só emite requisições do service worker em `context.on("request")` com
`PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS=1` (o spec define isso). É experimental:
o spec registra quantas requisições vieram do worker (anotação `service-worker-requests`),
mas não exige esse número. Independentemente disso, o stub confere que só recebeu
`POST /api/chat`, e a política de endpoint (loopback) é coberta por testes unitários.
