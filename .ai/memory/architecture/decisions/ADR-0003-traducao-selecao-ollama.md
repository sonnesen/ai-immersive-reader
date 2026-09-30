# ADR-0003: Tradução de texto selecionado via Ollama (mensageria, configuração, limites e permissões)

Autor: architect. Persistido pelo orchestrator.

## Contexto

O Passo 11 do MVP foi implementado sem ADR. O content script detecta a seleção e exibe o resultado; o `OllamaProvider` chama o Ollama local. A restrição do AGENTS.md exige que o conteúdo da página não saia da máquina. Este ADR registra as decisões e fixa as regras que faltavam: validação do endpoint, timeout, limite de texto e permissões.

## Decisão

### 1. Mensageria e isolamento do fetch

- O content script só coleta a seleção e renderiza a UI. Envia `browser.runtime.sendMessage(TranslateMessage)` ao background e recebe `TranslateResponse`.
- Tipos em `src/core/messages.ts`, como união discriminada por `type`. O background ignora tipos desconhecidos.
- Só o background lê configurações, instancia o provider e chama `fetch` ao Ollama (evita CORS e mixed content do content script, centraliza política e permissões).
- O background valida a mensagem em runtime (`typeof text === "string"`, não vazio, `sender.id === browser.runtime.id`).
- Resultado sempre `{ok:true,...}` ou `{ok:false,error}`; exceções não atravessam o canal.

### 2. Configuração e política de endpoint

- Configuração (`sourceLang`, `targetLang`, `model`, `endpoint`) em `browser.storage.local`. Não usar `storage.sync` (replica na nuvem do navegador).
- Padrões apenas em `DEFAULT_SETTINGS` (`core/config.ts`; modelo conforme ADR-0001).
- Função única `parseOllamaEndpoint(input: string): string` em `src/core/endpoint.ts`; lança erro se qualquer condição falhar e devolve `url.origin`:
  1. `new URL(input)` válido.
  2. `protocol === "http:"`.
  3. `hostname` exatamente `localhost` ou `127.0.0.1` (case-insensitive, sem sufixos/curingas).
  4. Sem usuário/senha, path, query ou hash.
  5. Porta livre (padrão 11434).
- `[::1]` fica fora do MVP (match patterns do Chromium não suportam literais IPv6).
- Aplicar em: página de opções (UX), `loadSettings` (revalida o storage; inválido → padrão) e construtor do `OllamaProvider` (barreira autoritativa).
- O fetch usa `redirect: "error"`.
- Hosts não loopback são proibidos, sem opção de confirmar.

### 3. Timeout e limite de texto

- Timeout: `AbortSignal.timeout(120_000)`, constante em `core/config.ts`. Timeout vira `ProviderUnavailableError("Tempo esgotado ao aguardar o Ollama.")`. Sem retry automático.
- Limite: `MAX_CHARS = 4000` em `core/`, aplicado no background (autoridade); o content script não trunca. Corte no último limite de frase ou espaço.
- `TranslateResponse` de sucesso inclui `truncated`, `originalLength` e `sentLength` (tamanho do trecho enviado à tradução). Quando truncado, a UI mostra aviso fixo: "Texto truncado: traduzidos os primeiros N de M caracteres."

### 4. Permissões mínimas

- `permissions: ["storage"]` (remover `activeTab`).
- `host_permissions: ["http://localhost/*", "http://127.0.0.1/*"]` (patterns ignoram a porta).
- Sem `tabs`, `scripting`, `webRequest` nem `<all_urls>` em `host_permissions`. O `<all_urls>` do content script é necessário no MVP.
- Pré-requisito operacional: o Ollama pode recusar (403) a origem `chrome-extension://`; documentar `OLLAMA_ORIGINS`.

## Consequências

- O conteúdo só trafega: página → content script → background → loopback; verificável por testes de `parseOllamaEndpoint`.
- Cada requisito de segurança tem um único ponto de verdade; o provider segue substituível.
- Ollama em outra máquina/LAN fica bloqueado (intencional).
- Sem `[::1]`; o limite de 4000 caracteres pode ser ajustado após os evals.
- `TranslateResponse` muda de contrato: atualizar content script e testes.

## Alternativas

- Fetch direto do content script: rejeitado (CORS, mixed content).
- Permitir qualquer endpoint com aviso: rejeitado (viola a restrição do projeto).
- Validar só nas opções: rejeitado (storage pode ser adulterado).
- `storage.sync`: rejeitado (sai da máquina).
- Truncar silenciosamente: rejeitado.
- Dividir textos em chunks: adiado.
- `host_permissions` em `<all_urls>` ou porta fixa: rejeitado.

## Acompanhamento

- Service worker MV3 pode ser encerrado durante `stream:false` longo; avaliar `stream:true` ou keepalive.
- Corrida de respostas no content script: usar `requestId`/token de cancelamento.
- Mensagens distintas para 403 (`OLLAMA_ORIGINS`) e 404 (modelo ausente); classes de erro distintas de `ProviderUnavailableError`.
- Testes para content script, background e opções.
