
- `fetch` global guardado em propriedade e chamado como método (`this.fetchFn(...)`) causa `Illegal invocation` no navegador; usar `(input, init) => fetch(input, init)`. Testes com `fetchFn` injetado não detectam isso: cobrir com `vi.stubGlobal("fetch")`.
- `qwen3` devolve raciocínio a menos que se envie `think: false` na API do Ollama.
