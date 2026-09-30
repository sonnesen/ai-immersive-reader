# Workflow: Memory Update

## Fluxo

Discovery
 ↓
Orchestrator
 ↓
Is it reusable?
 ├── No → discard
 └── Yes
       ↓
    Validate
       ↓
     Memory

## Regras

- Memória não é log.
- Só conhecimento reutilizável e validado.
- Orchestrator controla persistência.