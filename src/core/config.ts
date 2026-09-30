import { parseOllamaEndpoint } from "./endpoint";

export interface Settings {
  sourceLang: string;
  targetLang: string;
  model: string;
  endpoint: string;
}

// Modelo padrão: ADR-0001.
export const DEFAULT_SETTINGS: Settings = {
  sourceLang: "auto",
  targetLang: "pt-BR",
  model: "qwen3:8b",
  endpoint: "http://localhost:11434",
};

// ADR-0003.
export const MAX_CHARS = 4000;
export const REQUEST_TIMEOUT_MS = 120_000;

const nonEmpty = (value: unknown, fallback: string) =>
  typeof value === "string" && value.trim() !== "" ? value.trim() : fallback;

// Mescla e valida o que veio do storage (que pode ter sido adulterado).
export function mergeSettings(stored: Record<string, unknown>): Settings {
  let endpoint = DEFAULT_SETTINGS.endpoint;
  if (typeof stored.endpoint === "string") {
    try {
      endpoint = parseOllamaEndpoint(stored.endpoint);
    } catch {
      endpoint = DEFAULT_SETTINGS.endpoint;
    }
  }
  return {
    sourceLang: nonEmpty(stored.sourceLang, DEFAULT_SETTINGS.sourceLang),
    targetLang: nonEmpty(stored.targetLang, DEFAULT_SETTINGS.targetLang),
    model: nonEmpty(stored.model, DEFAULT_SETTINGS.model),
    endpoint,
  };
}

export async function loadSettings(): Promise<Settings> {
  const stored = await browser.storage.local.get({ ...DEFAULT_SETTINGS });
  return mergeSettings(stored);
}

export async function saveSettings(settings: Settings): Promise<void> {
  await browser.storage.local.set({ ...settings });
}
