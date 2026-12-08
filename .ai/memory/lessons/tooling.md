# Tooling

- Biome 2.6 formata também Markdown. Um bloco de código sem cerca de fechamento é "fechado" pelo `biome format --write` com a cerca colada na última linha (crases visíveis): feche os blocos com a cerca em linha própria antes de formatar.
- Ao atualizar o `@playwright/test`, instale o Chromium da revisão nova (`pnpm exec playwright install chromium`) antes do `pnpm eval:extension`.
