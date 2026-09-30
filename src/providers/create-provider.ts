import type { Settings } from "../core/config";
import type { TranslationProvider } from "../core/translation-provider";
import { OllamaProvider } from "./ollama";

export function createProvider(
  settings: Pick<Settings, "endpoint" | "model">,
): TranslationProvider {
  return new OllamaProvider({
    endpoint: settings.endpoint,
    model: settings.model,
  });
}
