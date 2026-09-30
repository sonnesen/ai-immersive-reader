
- `fetch` global guardado em propriedade e chamado como método (`this.fetchFn(...)`) causa `Illegal invocation` no navegador; usar `(input, init) => fetch(input, init)`. Testes com `fetchFn` injetado não detectam isso: cobrir com `vi.stubGlobal("fetch")`.
- `qwen3` devolve raciocínio a menos que se envie `think: false` na API do Ollama.

- Ollama 0.34.1 responde HTTP 403 a `Origin: chrome-extension://…` (e a qualquer origem fora de localhost) até que `OLLAMA_ORIGINS` a libere. Verificado por `curl -H "Origin: …" /api/tags` (403 vs 200 para `http://localhost:3000`). O e2e NÃO prova isso: usa um stub.
- Configuração no WSL (serviço systemd): `sudo systemctl edit ollama` com `[Service]` + `Environment="OLLAMA_ORIGINS=chrome-extension://<ID>"`, depois `sudo systemctl restart ollama`. Preferir o ID específico da extensão a `chrome-extension://*`.
- Cuidado no zsh: `${var:+-H "Origin: $var"}` não vira dois argumentos e o header pode nem ser enviado, dando falso 200. Passar `-H "Origin: ..."` explicitamente.
