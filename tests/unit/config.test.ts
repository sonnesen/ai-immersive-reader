import { describe, expect, test } from "vitest";
import {
  DEFAULT_SETTINGS,
  mergeSettings,
  parseLang,
  parseModel,
  parseSettingsForm,
} from "../../src/core/config";
import {
  loadSettings,
  type StorageArea,
  saveSettings,
} from "../../src/platform/settings-storage";

describe("parseLang", () => {
  test.each(["en", "pt-BR", "zh-Hans-CN", "fil"])("aceita %s", (v) => {
    expect(parseLang(v, { allowAuto: false })).toBe(v);
  });
  test.each([
    "",
    "e",
    "english language",
    "pt_BR",
    "auto",
    "en-",
    "a".repeat(40),
  ])("rejeita %j como destino", (v) => {
    expect(() => parseLang(v, { allowAuto: false })).toThrow();
  });
  test("auto só na origem", () => {
    expect(parseLang("AUTO", { allowAuto: true })).toBe("auto");
  });
});

describe("parseModel", () => {
  test.each(["qwen3:8b", "library/llama3.1:latest", "m"])("aceita %s", (v) => {
    expect(parseModel(v)).toBe(v);
  });
  test.each(["", " ", "-x", "a b", "a\nb", "x".repeat(101), "m;rm"])(
    "rejeita %j",
    (v) => {
      expect(() => parseModel(v)).toThrow();
    },
  );
});

describe("parseSettingsForm", () => {
  const form = {
    sourceLang: "auto",
    targetLang: "pt-BR",
    model: "qwen3:8b",
    endpoint: "http://127.0.0.1:11434/",
  };
  test("normaliza", () => {
    expect(parseSettingsForm(form).endpoint).toBe("http://127.0.0.1:11434");
  });
  test.each([
    { targetLang: "auto" },
    { model: "a b" },
    { endpoint: "http://evil.com" },
    { sourceLang: "x" },
  ])("rejeita %j", (patch) => {
    expect(() => parseSettingsForm({ ...form, ...patch })).toThrow();
  });
});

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

  test("tolerante: cada campo inválido volta ao padrão", () => {
    expect(
      mergeSettings({
        sourceLang: 1,
        targetLang: "  ",
        model: "a b",
        endpoint: "http://evil.com",
      }),
    ).toEqual(DEFAULT_SETTINGS);
    expect(mergeSettings({ model: "ok", targetLang: "auto" })).toEqual({
      ...DEFAULT_SETTINGS,
      model: "ok",
    });
  });
});

describe("settings-storage", () => {
  test("load revalida e save grava", async () => {
    const data: Record<string, unknown> = { endpoint: "https://x.com" };
    const area: StorageArea = {
      get: async (defaults) => ({ ...defaults, ...data }),
      set: async (items) => {
        Object.assign(data, items);
      },
    };
    expect((await loadSettings(area)).endpoint).toBe(DEFAULT_SETTINGS.endpoint);
    await saveSettings({ ...DEFAULT_SETTINGS, model: "m1" }, area);
    expect((await loadSettings(area)).model).toBe("m1");
  });
});
