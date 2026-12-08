# AI Immersive Reader

Extensão para Brave/Chromium, inspirada no Immersive Translate, que traduz **texto selecionado** em páginas web usando **exclusivamente modelos locais via [Ollama](https://ollama.com)**.

O conteúdo da página nunca sai da máquina: não há provedores remotos (Claude, OpenAI, Google etc.) e a extensão só aceita endpoints em loopback (`localhost`/`127.0.0.1`).

## Como funciona

1. Você seleciona um trecho ou parágrafo na página.
2. A extensão mostra um botão de tradução junto à seleção.
3. O texto é enviado ao `TranslationProvider` (implementação inicial: Ollama, com streaming).
4. A tradução aparece em um cartão próximo ao texto original.

Idioma de origem (`auto` por padrão), idioma de destino (`pt-BR` por padrão), modelo (`qwen3:8b` por padrão) e endpoint (`http://localhost:11434`) são configuráveis nas opções da extensão.

## Escopo

**MVP:** tradução de texto selecionado.

**Fora do MVP:** página inteira, glossário, cache, PDFs, vídeos, sumarização e explicações.

## Requisitos

- Node.js >= 22 (ver `.nvmrc`)
- [pnpm](https://pnpm.io)
- [Ollama](https://ollama.com) em execução local, com o modelo desejado:

  ```bash
  ollama pull qwen3:8b
  ```

- Brave (ou outro navegador Chromium)

## Instalação e build

```bash
pnpm install
pnpm build
```

O build é gerado em `.output/chrome-mv3`. Para desenvolvimento com recarga automática: `pnpm dev`.

### Carregar no Brave

1. Abra `brave://extensions` e ative o **Modo do desenvolvedor**.
2. Clique em **Carregar sem compactação** e selecione `.output/chrome-mv3`.
3. Anote o ID da extensão (necessário na próxima seção).

> Ao recarregar a extensão, recarregue também as abas abertas (F5); caso contrário aparece "Falha ao contatar a extensão.".

## Configurar o Ollama (`OLLAMA_ORIGINS`)

O Ollama responde HTTP 403 a requisições com `Origin: chrome-extension://…` até que a origem seja liberada. Prefira o ID específico da extensão a `chrome-extension://*`.

**Linux/WSL (serviço systemd):**

```bash
sudo systemctl edit ollama
```

```ini
[Service]
Environment="OLLAMA_ORIGINS=chrome-extension://<ID_DA_EXTENSAO>"
```

```bash
sudo systemctl restart ollama
```

Para outros ambientes, defina a variável de ambiente `OLLAMA_ORIGINS` antes de iniciar o Ollama.

## Scripts

| Comando                     | Descrição                                                            |
| --------------------------- | -------------------------------------------------------------------- |
| `pnpm dev`                  | Desenvolvimento com WXT                                              |
| `pnpm build`                | Build de produção                                                    |
| `pnpm typecheck`            | Verificação de tipos (TypeScript strict)                             |
| `pnpm lint` / `pnpm format` | Biome (checar / corrigir)                                            |
| `pnpm test`                 | Testes unitários (Vitest)                                            |
| `pnpm eval:translation`     | Evals de qualidade e segurança da tradução contra o Ollama real      |
| `pnpm eval:extension`       | E2E com Playwright: Chromium + extensão + stub de Ollama em loopback |

Detalhes dos testes E2E em [`tests/e2e/README.md`](tests/e2e/README.md) e dos evals em [`.ai/evals/`](.ai/evals/README.md).

## Estrutura

```text
src/
  core/         Lógica sem dependência de navegador (config, erros, provider, handler)
  platform/     Adaptadores de extensão (storage, mensagens, keepalive do service worker)
  providers/    Implementações de TranslationProvider (Ollama)
  content/      UI injetada na página (botão e cartão de tradução)
  entrypoints/  background, content script, popup e página de opções (WXT)
tests/          Testes unitários e e2e
.ai/            Agentes, workflows, evals e memória do projeto
```

## Estado atual

Typecheck, lint, testes unitários, evals de tradução e E2E passam. A validação manual no Brave real ainda está em andamento; veja [`.ai/memory/development/manual-validation.md`](.ai/memory/development/manual-validation.md) e as limitações em [`known issues`](.ai/memory/development/know-issues.md).

## Documentação do projeto

- [`PROJECT.md`](PROJECT.md): visão, escopo, restrições e stack
- [`AGENTS.md`](AGENTS.md): instruções para agentes de IA que atuam no projeto
- [`SECURITY.md`](SECURITY.md): como reportar vulnerabilidades
- [`.ai/memory/architecture/decisions/`](.ai/memory/architecture/decisions/README.md): ADRs

## Licença

[MIT](LICENSE) © 2026 sonnesen
