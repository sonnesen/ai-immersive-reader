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

// ADR-0003 / ADR-0004.
export const MAX_CHARS = 4000;
export const MAX_OUTPUT_CHARS = 32_000;
export const FIRST_BYTE_TIMEOUT_MS = 120_000;
export const IDLE_TIMEOUT_MS = 30_000;
export const TOTAL_TIMEOUT_MS = 300_000;
export const KEEPALIVE_INTERVAL_MS = 20_000;

const LANG_PATTERN = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8}){0,3}$/;
const MODEL_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:/-]{0,99}$/;

// `auto` só é aceito como idioma de origem. Lança Error se inválido.
export function parseLang(
  input: string,
  { allowAuto }: { allowAuto: boolean },
): string {
  const value = input.trim();
  if (allowAuto && value.toLowerCase() === "auto") return "auto";
  if (value.length > 35 || !LANG_PATTERN.test(value)) {
    throw new Error(
      allowAuto
        ? 'Idioma inválido. Use "auto" ou um código como en, pt-BR.'
        : "Idioma inválido. Use um código como en, pt-BR.",
    );
  }
  return value;
}

export function parseModel(input: string): string {
  const value = input.trim();
  if (!MODEL_PATTERN.test(value)) {
    throw new Error("Nome de modelo inválido.");
  }
  return value;
}

// Estrito: usado no formulário de opções.
export function parseSettingsForm(
  input: Record<keyof Settings, string>,
): Settings {
  return {
    sourceLang: parseLang(input.sourceLang, { allowAuto: true }),
    targetLang: parseLang(input.targetLang, { allowAuto: false }),
    model: parseModel(input.model),
    endpoint: parseOllamaEndpoint(input.endpoint),
  };
}

const orDefault = <T>(parse: () => T, fallback: T): T => {
  try {
    return parse();
  } catch {
    return fallback;
  }
};

// Tolerante: cada campo inválido volta ao padrão (o storage pode ser adulterado).
export function mergeSettings(stored: Record<string, unknown>): Settings {
  const str = (key: string) =>
    typeof stored[key] === "string" ? (stored[key] as string) : "";
  return {
    sourceLang: orDefault(
      () => parseLang(str("sourceLang"), { allowAuto: true }),
      DEFAULT_SETTINGS.sourceLang,
    ),
    targetLang: orDefault(
      () => parseLang(str("targetLang"), { allowAuto: false }),
      DEFAULT_SETTINGS.targetLang,
    ),
    model: orDefault(() => parseModel(str("model")), DEFAULT_SETTINGS.model),
    endpoint: orDefault(
      () => parseOllamaEndpoint(str("endpoint")),
      DEFAULT_SETTINGS.endpoint,
    ),
  };
}
