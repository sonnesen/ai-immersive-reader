import { expect, test } from "vitest";
import type { TranslationProvider } from "../../src/core/translation-provider";

test("TranslationProvider é substituível", async () => {
  const fake: TranslationProvider = {
    translate: async (r) => `[${r.targetLang}] ${r.text}`,
  };
  expect(
    await fake.translate({ text: "hi", sourceLang: "en", targetLang: "pt" }),
  ).toBe("[pt] hi");
});
