export interface TranslationRequest {
  text: string;
  sourceLang: string;
  targetLang: string;
}

export interface TranslationProvider {
  translate(request: TranslationRequest): Promise<string>;
}

export {
  ProviderResponseError,
  ProviderUnavailableError,
} from "./errors";
