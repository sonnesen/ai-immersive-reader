export interface TranslationRequest {
  text: string;
  sourceLang: string;
  targetLang: string;
}

export interface TranslationProvider {
  translate(request: TranslationRequest): Promise<string>;
}

export class ProviderUnavailableError extends Error {
  constructor(message = "Provider de tradução indisponível.") {
    super(message);
    this.name = "ProviderUnavailableError";
  }
}

export class ProviderResponseError extends Error {
  constructor(message = "Resposta inválida do provider de tradução.") {
    super(message);
    this.name = "ProviderResponseError";
  }
}
