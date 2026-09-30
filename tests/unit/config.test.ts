import { afterEach, describe, expect, test, vi } from "vitest";
import {
  DEFAULT_SETTINGS,
  loadSettings,
  mergeSettings,
} from "../../src/core/config";

afterEach(() => vi.unstubAllGlobals());

describe("mergeSettings", () => {
  test("usa padrões quando o storage está vazio", () => {
    expect(mergeSettings({})).toEqual(DEFAULT_SETTINGS);
  });

  test("aplica valores válidos e normaliza o endpoint", () => {
    expect(
      mergeSettings({
        sourceLang: "en",
        targetLang: "es",
        model: "llama3",
        endpoint: "http://127.0.0.1:9000/",
      }),
    ).toEqual({
      sourceLang: "en",
      targetLang: "es",
      model: "llama3",
      endpoint: "http://127.0.0.1:9000",
    });
  });

  test("endpoint inválido volta ao padrão", () => {
    expect(mergeSettings({ endpoint: "http://evil.com" }).endpoint).toBe(
      DEFAULT_SETTINGS.endpoint,
    );
  });

  test("tipos inválidos ou vazios voltam ao padrão", () => {
    expect(
      mergeSettings({ sourceLang: 1, targetLang: "  ", model: null }),
    ).toEqual(DEFAULT_SETTINGS);
  });
});

test("loadSettings revalida o storage", async () => {
  vi.stubGlobal("browser", {
    storage: {
      local: {
        get: async () => ({ ...DEFAULT_SETTINGS, endpoint: "https://x.com" }),
      },
    },
  });
  expect((await loadSettings()).endpoint).toBe(DEFAULT_SETTINGS.endpoint);
});
