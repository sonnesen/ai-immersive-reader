# Loopback Translate

## Visão

Criar uma extensão para Brave/Chromium inspirada na experiência do Immersive Translate, inicialmente voltada para tradução de textos selecionados em páginas web, usando exclusivamente modelos locais via Ollama.

## Objetivo do MVP

1. Extensão instalada no Brave.
2. Usuário seleciona um trecho/parágrafo.
3. Extensão identifica a seleção.
4. Texto é enviado para um `TranslationProvider`.
5. Implementação inicial do provider usa Ollama.
6. Tradução aparece próxima ao texto original.
7. Idioma de origem/destino configurável.
8. Conteúdo da página não sai da máquina.

## Fora do MVP

- Tradução de página inteira
- Glossário
- Cache
- PDFs
- Vídeos
- Sumarização
- Explicações

## Restrições

- Brave/Chromium
- TypeScript strict
- Ollama local
- Nenhum provedor remoto
- Sem Claude, OpenAI, Google ou similares

## Stack

- Node.js LTS
- TypeScript strict
- pnpm
- WXT
- Vitest
- Playwright
- Biome
- fetch nativo para Ollama
- Evals em Node + tsx + YAML
- Sem runtime customizado de agentes no MVP
- CI com GitHub Actions (sensores e e2e; o eval de tradução fica fora, pois precisa de Ollama real)
- Git + .gitignore + .editorconfig
