export type ErrorCode =
  | "origin_forbidden"
  | "model_not_found"
  | "timeout"
  | "unavailable"
  | "invalid_response"
  | "invalid_config"
  | "invalid_text"
  | "unauthorized_sender"
  | "unknown";

export class ProviderError extends Error {
  constructor(
    readonly code: ErrorCode,
    readonly detail?: string,
    message?: string,
  ) {
    super(message ?? (detail ? `${code}: ${detail}` : code));
    this.name = "ProviderError";
  }
}

export class OriginForbiddenError extends ProviderError {
  constructor() {
    super("origin_forbidden");
    this.name = "OriginForbiddenError";
  }
}

export class ModelNotFoundError extends ProviderError {
  constructor(model: string) {
    super("model_not_found", model);
    this.name = "ModelNotFoundError";
  }
}

export class ProviderTimeoutError extends ProviderError {
  constructor() {
    super("timeout");
    this.name = "ProviderTimeoutError";
  }
}

export class ProviderUnavailableError extends ProviderError {
  constructor(detail?: string) {
    super("unavailable", detail);
    this.name = "ProviderUnavailableError";
  }
}

export class ProviderResponseError extends ProviderError {
  constructor(detail?: string) {
    super("invalid_response", detail);
    this.name = "ProviderResponseError";
  }
}

// Extensão do ADR-0004: configuração inválida detectada no provider.
export class InvalidConfigError extends ProviderError {
  constructor(detail?: string) {
    super("invalid_config", detail);
    this.name = "InvalidConfigError";
  }
}
