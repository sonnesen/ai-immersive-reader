import { MAX_CHARS, type Settings } from "./config";
import { ProviderError } from "./errors";
import type { TranslateResponse } from "./messages";
import { clampText } from "./text";
import type { TranslationProvider } from "./translation-provider";

export interface TranslateDeps {
  loadSettings(): Promise<Settings>;
  createProvider(settings: Settings): TranslationProvider;
}

export async function handleTranslate(
  text: string,
  deps: TranslateDeps,
): Promise<TranslateResponse> {
  try {
    const clamped = clampText(text.trim(), MAX_CHARS);
    if (clamped.text === "") return { ok: false, code: "invalid_text" };
    const settings = await deps.loadSettings();
    const provider = deps.createProvider(settings);
    const translation = await provider.translate({
      text: clamped.text,
      sourceLang: settings.sourceLang,
      targetLang: settings.targetLang,
    });
    return {
      ok: true,
      translation,
      truncated: clamped.truncated,
      originalLength: clamped.originalLength,
      sentLength: clamped.text.length,
    };
  } catch (error) {
    if (error instanceof ProviderError) {
      return {
        ok: false,
        code: error.code,
        ...(error.detail !== undefined && { detail: error.detail }),
      };
    }
    return { ok: false, code: "unknown" };
  }
}

// Valida a mensagem em runtime. Devolve undefined para tipos desconhecidos
// (o background os ignora).
export function handleMessage(
  message: unknown,
  senderId: string | undefined,
  runtimeId: string,
  deps: TranslateDeps,
): Promise<TranslateResponse> | undefined {
  if ((message as { type?: unknown } | null)?.type !== "translate") {
    return undefined;
  }
  if (senderId !== runtimeId) {
    return Promise.resolve({ ok: false, code: "unauthorized_sender" });
  }
  const text = (message as { text?: unknown }).text;
  if (typeof text !== "string" || text.trim() === "") {
    return Promise.resolve({ ok: false, code: "invalid_text" });
  }
  return handleTranslate(text, deps);
}
