// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { createTranslateUi } from "../../src/content/translate-ui";
import type { TranslateResponse } from "../../src/core/messages";
import type { SelectionInfo } from "../../src/core/selection";

let selection: SelectionInfo | null;
const rect = { left: 10, bottom: 20 } as DOMRect;

function setup(send: (m: unknown) => Promise<unknown>) {
  const ui = createTranslateUi({
    document,
    sendMessage: send,
    shadowMode: "open",
    readSelection: () => selection,
    isTrusted: () => true,
  });
  const root = ui.host.shadowRoot as ShadowRoot;
  return { ui, root, box: root.querySelector(".box") as HTMLElement };
}

const tick = () => vi.advanceTimersByTimeAsync(1);
const flush = async () => {
  await vi.advanceTimersByTimeAsync(1);
};

beforeEach(() => {
  vi.useFakeTimers();
  document.documentElement.replaceChildren(
    document.createElement("head"),
    document.createElement("body"),
  );
  selection = { text: "hello", rect };
});
afterEach(() => vi.useRealTimers());

const mouseup = () =>
  document.body.dispatchEvent(
    new MouseEvent("mouseup", { bubbles: true, composed: true }),
  );
const keyup = (key: string, init: KeyboardEventInit = {}) =>
  document.body.dispatchEvent(
    new KeyboardEvent("keyup", { key, bubbles: true, composed: true, ...init }),
  );

describe("createTranslateUi", () => {
  test("mostra o botão Traduzir após mouseup", async () => {
    const { box } = setup(async () => undefined);
    mouseup();
    await tick();
    expect(box.querySelector("button")?.textContent).toBe("Traduzir");
  });

  test("clique envia mensagem e mostra a tradução com aviso de truncamento", async () => {
    const send = vi.fn(
      async (): Promise<TranslateResponse> => ({
        ok: true,
        translation: "olá",
        truncated: true,
        originalLength: 5000,
        sentLength: 4000,
      }),
    );
    const { box } = setup(send);
    mouseup();
    await tick();
    box.querySelector("button")?.click();
    await flush();
    expect(send).toHaveBeenCalledWith({ type: "translate", text: "hello" });
    expect(box.querySelector(".card")?.textContent).toBe("olá");
    expect(box.querySelector(".notice")?.textContent).toBe(
      "Texto truncado: traduzidos os primeiros 4000 de 5000 caracteres.",
    );
  });

  test("sem truncamento não há aviso", async () => {
    const { box } = setup(async () => ({
      ok: true,
      translation: "olá",
      truncated: false,
      originalLength: 5,
      sentLength: 5,
    }));
    mouseup();
    await tick();
    box.querySelector("button")?.click();
    await flush();
    expect(box.querySelector(".notice")).toBeNull();
  });

  test("erro é mostrado pela mensagem do código", async () => {
    const { box } = setup(async () => ({
      ok: false,
      code: "model_not_found",
      detail: "qwen3:8b",
    }));
    mouseup();
    await tick();
    box.querySelector("button")?.click();
    await flush();
    expect(box.querySelector(".card.error")?.textContent).toContain(
      "ollama pull qwen3:8b",
    );
  });

  test("falha de sendMessage mostra erro de contato", async () => {
    const { box } = setup(async () => {
      throw new Error("x");
    });
    mouseup();
    await tick();
    box.querySelector("button")?.click();
    await flush();
    expect(box.querySelector(".card.error")?.textContent).toBe(
      "Falha ao contatar a extensão.",
    );
  });

  test("resposta obsoleta (após Escape) é descartada", async () => {
    let resolve!: (r: TranslateResponse) => void;
    const { box } = setup(() => new Promise((r) => (resolve = r as never)));
    mouseup();
    await tick();
    box.querySelector("button")?.click();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    resolve({
      ok: true,
      translation: "tarde",
      truncated: false,
      originalLength: 5,
      sentLength: 5,
    });
    await flush();
    expect(box.hasChildNodes()).toBe(false);
  });

  test("Escape esconde a UI", async () => {
    const { box } = setup(async () => undefined);
    mouseup();
    await tick();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(box.hasChildNodes()).toBe(false);
  });

  test("keyup de seta mostra o botão; Tab não", async () => {
    const { box } = setup(async () => undefined);
    keyup("Tab");
    await tick();
    expect(box.hasChildNodes()).toBe(false);
    keyup("ArrowRight", { shiftKey: true });
    await tick();
    expect(box.querySelector("button")).not.toBeNull();
  });

  test("Ctrl+A dispara e mesmo texto não recria a UI", async () => {
    const { box } = setup(async () => undefined);
    keyup("a", { ctrlKey: true });
    await tick();
    const first = box.querySelector("button");
    expect(first).not.toBeNull();
    keyup("Shift");
    await tick();
    expect(box.querySelector("button")).toBe(first);
  });

  test("sem seleção esconde a UI", async () => {
    const { box } = setup(async () => undefined);
    mouseup();
    await tick();
    selection = null;
    mouseup();
    await tick();
    expect(box.hasChildNodes()).toBe(false);
  });
});

describe("eventos sintéticos (padrão: event.isTrusted)", () => {
  function setupDefault(send: (m: unknown) => Promise<unknown>) {
    const ui = createTranslateUi({
      document,
      sendMessage: send,
      shadowMode: "open",
      readSelection: () => selection,
    });
    const root = ui.host.shadowRoot as ShadowRoot;
    return root.querySelector(".box") as HTMLElement;
  }

  test("mouseup e keyup disparados pela página não mostram o botão", async () => {
    const box = setupDefault(async () => undefined);
    mouseup();
    keyup("ArrowRight");
    await tick();
    expect(box.hasChildNodes()).toBe(false);
  });

  test("Escape disparado pela página não esconde a UI", async () => {
    let trusted = true;
    const ui = createTranslateUi({
      document,
      sendMessage: async () => undefined,
      shadowMode: "open",
      readSelection: () => selection,
      isTrusted: () => trusted,
    });
    const box = (ui.host.shadowRoot as ShadowRoot).querySelector(
      ".box",
    ) as HTMLElement;
    mouseup();
    await tick();
    trusted = false;
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(box.querySelector("button")).not.toBeNull();
  });

  test("clique sintético no botão não envia o texto", async () => {
    let trusted = true;
    const send = vi.fn(async () => undefined);
    const ui = createTranslateUi({
      document,
      sendMessage: send,
      shadowMode: "open",
      readSelection: () => selection,
      isTrusted: () => trusted,
    });
    const box = (ui.host.shadowRoot as ShadowRoot).querySelector(
      ".box",
    ) as HTMLElement;
    mouseup();
    await tick();
    trusted = false;
    box.querySelector("button")?.click();
    await flush();
    expect(send).not.toHaveBeenCalled();
  });
});

describe("destroy", () => {
  test("remove o host e para de reagir a eventos", async () => {
    const { ui, box } = setup(async () => undefined);
    mouseup();
    await tick();
    expect(box.querySelector("button")).not.toBeNull();
    ui.destroy();
    expect(document.documentElement.contains(ui.host)).toBe(false);
    expect(box.hasChildNodes()).toBe(false);
    mouseup();
    keyup("ArrowRight");
    await tick();
    expect(box.hasChildNodes()).toBe(false);
  });

  test("refresh agendado antes do destroy não recria a UI", async () => {
    const { ui, box } = setup(async () => undefined);
    mouseup();
    ui.destroy();
    await tick();
    expect(box.hasChildNodes()).toBe(false);
  });

  test("resposta que chega depois do destroy é descartada", async () => {
    let resolve!: (r: TranslateResponse) => void;
    const send = vi.fn(
      () => new Promise<TranslateResponse>((r) => (resolve = r)),
    );
    const { ui, box } = setup(send);
    mouseup();
    await tick();
    box.querySelector("button")?.click();
    ui.destroy();
    resolve({
      ok: true,
      translation: "olá",
      truncated: false,
      originalLength: 5,
      sentLength: 5,
    });
    await flush();
    expect(box.hasChildNodes()).toBe(false);
  });

  test("chamar destroy duas vezes não falha", () => {
    const { ui } = setup(async () => undefined);
    ui.destroy();
    expect(() => ui.destroy()).not.toThrow();
  });
});
