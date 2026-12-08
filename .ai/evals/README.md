# Evals

## Princípios

- Locais, reproduzíveis e baratos.
- Sem chamadas remotas.
- 25 casos iniciais.
- Aprovação MVP: 90% pass + zero falhas críticas.

## Falhas críticas

- Perda de números
- Perda de URLs
- Perda de código
- Idioma errado
- Chamada de rede

## Estrutura

- `translation/`
- `extension/`
- `harness/`

## Execução

```text
pnpm eval:translation
pnpm eval:extension
pnpm eval:harness
```
