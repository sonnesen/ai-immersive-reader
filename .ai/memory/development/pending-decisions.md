# Pending Decisions

- Validação humana no Brave: `manual-validation.md` (10 itens pendentes; inclui Brave no Windows + Ollama no WSL).
- Renomear a pasta local para `loopback-translate` (opcional; o repositório no GitHub já foi renomeado). Muda o ID da extensão carregada sem empacotar, e as configurações salvas ficam para trás.
- `eval:harness` fora do MVP (sem runtime customizado de agentes).
- Reavaliar iframes (`all_frames`) e seleção sem teclado.
- Avaliação qualitativa humana (adequação/fluência) a partir dos relatórios do eval. A comparação de modelos foi feita em 2026-12-08 (`model-comparison.md`).
- Detecção de idioma do eval continua heurística (stopwords de pt, en, es, fr, de): empates agora são `unchecked`, mas texto curto ainda decide por uma palavra.
