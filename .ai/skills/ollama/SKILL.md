# Ollama

## Purpose

Integração local com Ollama.

## When to use

Ao implementar provider de tradução ou LLM-as-judge local.

## Knowledge

- Endpoint padrão: `http://localhost:11434`
- Modelos configuráveis por env
- Sem SDK obrigatório

## Rules

- Somente local.
- Sem chamadas remotas.
- Tratar indisponibilidade.

## Validation

- Requisição local funciona.
- Erro é tratado quando Ollama está offline.