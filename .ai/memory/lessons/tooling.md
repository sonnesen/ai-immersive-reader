# Tooling

- Biome 2.6 formata também Markdown. Um bloco de código sem cerca de fechamento é "fechado" pelo `biome format --write` com a cerca colada na última linha (crases visíveis): feche os blocos com a cerca em linha própria antes de formatar.
- Ao atualizar o `@playwright/test`, instale o Chromium da revisão nova (`pnpm exec playwright install chromium`) antes do `pnpm eval:extension`.
- Com `packageManager` no `package.json`, o pnpm 12 grava o próprio pnpm (`packageManagerDependencies` e o binário de cada plataforma) no `pnpm-lock.yaml`. Ao mudar o `packageManager`, rode `pnpm install` e commite o lockfile; sem isso o `--frozen-lockfile` do CI falha. Com `node_modules` já instalado o erro não aparece: teste com `rm -rf node_modules` antes.
- O e2e usa `headless: false`: em máquina sem tela (CI), rode sob `xvfb-run -a`.
