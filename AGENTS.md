# AGENTS.md

## Propósito

Instruções gerais, independentes de ferramenta, para agentes de IA que atuam neste projeto.

## Hierarquia de autoridade

Em caso de conflito:

1. Decisões do usuário
2. AGENTS.md
3. PROJECT.md
4. ADRs
5. Demais memórias
6. Suposições dos agentes

Conflitos devem ser explicitados, nunca resolvidos silenciosamente.

## Restrições do projeto

- Navegador-alvo: Brave, usando APIs de extensões Chromium.
- IA: somente modelos locais via Ollama.
- Proibido usar Claude, OpenAI, Google ou qualquer provedor remoto.
- Conteúdo da página não sai da máquina.
- MVP: tradução de texto selecionado em páginas web.
- Fora do MVP: página inteira, glossário, cache, PDFs, vídeos, sumarização, explicações.

## Agentes

- `orchestrator`: coordena todos os workflows. Único coordenador.
- `architect`: decisões arquiteturais, desenho de componentes, ADRs. Não implementa.
- `developer`: implementação e testes conforme arquitetura.
- `reviewer`: verifica requisitos, arquitetura, qualidade, segurança, testes e regressões. Não corrige diretamente.

## Comunicação

Agentes especializados não conversam livremente entre si.

```text
User
 ↓
Orchestrator
 ├── Architect
 ├── Developer
 └── Reviewer
```
