import type { ErrorCode } from "./errors";

// Mensagens pt-BR montadas na UI. Nunca inclui texto bruto do Ollama.
export function messageFor(code: ErrorCode, detail?: string): string {
  switch (code) {
    case "origin_forbidden":
      return "O Ollama recusou a origem da extensão (HTTP 403). Configure OLLAMA_ORIGINS=chrome-extension://<ID da extensão> (o ID aparece na página de extensões do navegador) e reinicie o Ollama.";
    case "model_not_found":
      return `Modelo não instalado no Ollama. Execute: ollama pull ${detail ?? "<modelo>"}`;
    case "timeout":
      return "Tempo esgotado ao aguardar o Ollama.";
    case "unavailable":
      return `Não foi possível conectar ao Ollama. Ele está em execução?${detail ? ` (${detail})` : ""}`;
    case "invalid_response":
      return "Resposta inválida do Ollama.";
    case "invalid_config":
      return `Configuração inválida${detail ? `: ${detail}` : "."}`;
    case "invalid_text":
      return "Texto inválido.";
    case "unauthorized_sender":
      return "Remetente não autorizado.";
    default:
      return "Erro desconhecido.";
  }
}
