import { describe, expect, test } from "vitest";
import { clampText } from "../../src/core/text";

describe("clampText", () => {
  test("não trunca texto dentro do limite", () => {
    expect(clampText("Olá.", 10)).toEqual({
      text: "Olá.",
      truncated: false,
      originalLength: 4,
    });
  });

  test("corta no último fim de frase", () => {
    const input = `aa ${"b".repeat(17)}. dd eeeeeeeeee`;
    const r = clampText(input, 27);
    expect(r.text).toBe(`aa ${"b".repeat(17)}.`);
    expect(r.truncated).toBe(true);
    expect(r.originalLength).toBe(input.length);
  });

  test("sem fim de frase, corta no último espaço", () => {
    expect(clampText("aaaa bbbb cccc", 12).text).toBe("aaaa bbbb");
  });

  test("corta exatamente quando o próximo caractere é espaço", () => {
    expect(clampText("aaaa bbbb cccc", 9).text).toBe("aaaa bbbb");
  });

  test("sem espaços, corte duro sem partir surrogate pairs", () => {
    const text = "😀".repeat(10);
    const r = clampText(text, 5);
    expect(r.text).toBe("😀😀");
    expect(r.truncated).toBe(true);
  });
});

describe("clampText janela de busca", () => {
  test("mantém mais de 80% do limite sem fim de frase na janela", () => {
    const r = clampText(`Hi. ${"word ".repeat(1000)}`, 4000);
    expect(r.truncated).toBe(true);
    expect(r.text.length).toBeGreaterThan(3200);
  });

  test("sem espaços na janela, corte duro", () => {
    const r = clampText(`Ola. ${"a".repeat(6000)}`, 4000);
    expect(r.text.length).toBeGreaterThan(3200);
  });
});
