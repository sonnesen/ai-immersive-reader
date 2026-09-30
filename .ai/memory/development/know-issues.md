# Known Issues

- Iframes não são tratados (`all_frames: false`): seleção dentro de iframe não mostra o botão (ADR-0004, item 4).
- `selectionchange` não é usado; seleção por teclado usa `keyup` (ADR-0004, item 4).
- Modelos pequenos (8B) podem obedecer instruções injetadas no texto; impacto limitado a uma tradução errada. Monitorado pelos evals.
- Posicionamento do cartão sem colisão com a borda da viewport.
