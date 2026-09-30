import { describe, expect, test } from "vitest";
import { readSelection, type SelectionSource } from "../../src/core/selection";

const rect = (n: number) => ({ left: n }) as DOMRect;

describe("readSelection", () => {
  test("lê seleção de input pelo valor e posiciona pelo elemento", () => {
    const doc: SelectionSource = {
      activeElement: {
        tagName: "INPUT",
        value: "olá mundo cruel",
        selectionStart: 4,
        selectionEnd: 9,
        getBoundingClientRect: () => rect(1),
      },
      getSelection: () => null,
    };
    expect(readSelection(doc)).toEqual({ text: "mundo", rect: rect(1) });
  });

  test("input sem seleção retorna null", () => {
    const doc: SelectionSource = {
      activeElement: {
        tagName: "TEXTAREA",
        value: "abc",
        selectionStart: 1,
        selectionEnd: 1,
        getBoundingClientRect: () => rect(1),
      },
      getSelection: () => null,
    };
    expect(readSelection(doc)).toBeNull();
  });

  test("ignora input de senha", () => {
    const doc: SelectionSource = {
      activeElement: {
        tagName: "INPUT",
        type: "password",
        value: "segredo",
        selectionStart: 0,
        selectionEnd: 7,
        getBoundingClientRect: () => rect(1),
      },
      getSelection: () => null,
    };
    expect(readSelection(doc)).toBeNull();
  });

  test("usa a Selection API fora de campos de texto", () => {
    const doc: SelectionSource = {
      activeElement: { tagName: "BODY" },
      getSelection: () => ({
        rangeCount: 1,
        toString: () => "  texto ",
        getRangeAt: () => ({ getBoundingClientRect: () => rect(2) }),
      }),
    };
    expect(readSelection(doc)).toEqual({ text: "texto", rect: rect(2) });
  });

  test("sem seleção retorna null", () => {
    const doc: SelectionSource = {
      activeElement: null,
      getSelection: () => ({
        rangeCount: 0,
        toString: () => "",
        getRangeAt: () => ({ getBoundingClientRect: () => rect(0) }),
      }),
    };
    expect(readSelection(doc)).toBeNull();
  });
});
