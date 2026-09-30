# ADR-0001: Modelo padrão do Ollama

## Contexto

O MVP traduz texto selecionado usando apenas modelos locais via Ollama. Modelos instalados: `qwen3:8b` (5,2 GB) e `phi4:14b` (9,1 GB).

## Decisão

O modelo padrão é `qwen3:8b`. O modelo deve ser configurável pelo usuário.

## Consequências

- Menor uso de memória e latência menor.
- O provider Ollama recebe o modelo por configuração; o valor padrão fica em um único lugar.
- A qualidade da tradução deve ser medida nos evals antes de trocar o padrão.

## Alternativas

- `phi4:14b`: maior, mais lento e com foco maior em inglês.
