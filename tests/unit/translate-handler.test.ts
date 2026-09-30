import { describe, expect, test, vi } from "vitest";
import { DEFAULT_SETTINGS, MAX_CHARS } from "../../src/core/config";
import {
  handleMessage,
  handleTranslate,
  type TranslateDeps,
} from "../../src/core/translate-handler";

const makeDeps = (
  translate = vi.fn(async (r: { text: string }) => `T:${r.text}`),
) => {
  const deps: TranslateDeps = {
    loadSettings: async () => DEFAULT_SETTINGS,
    createProvider: () => ({ translate }),
  };
  return { deps, translate };
};

describe("handleTranslate", () => {
  test("sucesso", async () => {
    const { deps } = makeDeps();
    expect(await handleTranslate("oi", deps)).toEqual({
      ok: true,
      translation: "T:oi",
      truncated: false,
      originalLength: 2,
      sentLength: 2,
    });
  });

  test("trunca no background", async () => {
    const { deps, translate } = makeDeps();
    const text = "palavra ".repeat(1000);
    const res = await handleTranslate(text, deps);
    expect(res.ok && res.truncated).toBe(true);
    if (res.ok) {
      expect(res.originalLength).toBe(text.trim().length);
      expect(res.sentLength).toBeLessThanOrEqual(MAX_CHARS);
    }
    expect(translate.mock.calls[0]?.[0].text.length).toBeLessThanOrEqual(
      MAX_CHARS,
    );
  });

  test("texto só de espaços vira erro sem chamar o provider", async () => {
    const { deps, translate } = makeDeps();
    expect(await handleTranslate("  \n ", deps)).toEqual({
      ok: false,
      error: "Texto inválido.",
    });
    expect(translate).not.toHaveBeenCalled();
  });

  test("erro do provider vira ok:false", async () => {
    const { deps } = makeDeps(
      vi.fn(async () => {
        throw new Error("falhou");
      }),
    );
    expect(await handleTranslate("oi", deps)).toEqual({
      ok: false,
      error: "falhou",
    });
  });

  test("erro na criação do provider vira ok:false", async () => {
    const deps: TranslateDeps = {
      loadSettings: async () => DEFAULT_SETTINGS,
      createProvider: () => {
        throw new Error("endpoint");
      },
    };
    expect(await handleTranslate("oi", deps)).toEqual({
      ok: false,
      error: "endpoint",
    });
  });
});

describe("handleMessage", () => {
  const { deps } = makeDeps();

  test("tipo desconhecido é ignorado", () => {
    expect(handleMessage({ type: "x" }, "id", "id", deps)).toBeUndefined();
    expect(handleMessage(undefined, "id", "id", deps)).toBeUndefined();
    expect(handleMessage("translate", "id", "id", deps)).toBeUndefined();
  });

  test.each([
    { type: "translate" },
    { type: "translate", text: 5 },
    { type: "translate", text: "   " },
  ])("payload inválido %j", async (message) => {
    const res = await handleMessage(message, "id", "id", deps);
    expect(res).toEqual({ ok: false, error: "Texto inválido." });
  });

  test("remetente diferente é recusado", async () => {
    const res = await handleMessage(
      { type: "translate", text: "oi" },
      "outro",
      "id",
      deps,
    );
    expect(res?.ok).toBe(false);
  });

  test("mensagem válida traduz", async () => {
    const res = await handleMessage(
      { type: "translate", text: "oi" },
      "id",
      "id",
      deps,
    );
    expect(res?.ok).toBe(true);
  });
});
