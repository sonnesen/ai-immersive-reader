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

## Revisão (2026-12-08)

Comparação com o eval (28 casos, 3 rodadas por modelo; detalhes em `.ai/memory/development/model-comparison.md`): `phi4:14b` traduziu melhor e não obedeceu a nenhuma injeção, mas foi ~4,5× mais lento (2,1 s × 0,48 s por caso) numa GPU de 8 GB, onde não cabe inteiro, e usou português de Portugal. `qwen3:8b` obedeceu à injeção do `inj-01` em 1 de 3 rodadas. **Decisão mantida:** `qwen3:8b` como padrão; `phi4:14b` como opção configurável. Reavaliar com GPU ≥ 12 GB ou com um modelo candidato novo.
