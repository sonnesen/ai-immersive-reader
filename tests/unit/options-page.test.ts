// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { DEFAULT_SETTINGS } from "../../src/core/config";

// Página real de opções, sem a tag <script> (o módulo é importado pelo teste).
const html = readFileSync(
  resolve(__dirname, "../../src/entrypoints/options/index.html"),
  "utf8",
);
const body = (html.match(/<body>([\s\S]*)<\/body>/)?.[1] ?? "").replace(
  /<script[\s\S]*?<\/script>/,
  "",
);

let stored: Record<string, unknown>;
let failLoad: boolean;
const set = vi.fn(async (items: Record<string, unknown>) => {
  stored = { ...stored, ...items };
});

const flush = () => new Promise((r) => setTimeout(r, 0));
const field = (id: string) => document.getElementById(id) as HTMLInputElement;
const status = () => document.getElementById("status") as HTMLElement;

async function openPage() {
  document.body.innerHTML = body;
  Object.assign(globalThis, {
    browser: {
      storage: {
        local: {
          get: async (defaults: Record<string, unknown>) => {
            if (failLoad) throw new Error("storage indisponível");
            return { ...defaults, ...stored };
          },
          set,
        },
      },
    },
  });
  vi.resetModules();
  await import("../../src/entrypoints/options/main");
  await flush();
}

async function submit() {
  const form = document.getElementById("form") as HTMLFormElement;
  form.dispatchEvent(new Event("submit", { cancelable: true }));
  await flush();
}

beforeEach(() => {
  stored = {};
  failLoad = false;
  set.mockClear();
});

describe("página de opções", () => {
  test("preenche os campos com os padrões quando nada foi salvo", async () => {
    await openPage();
    expect(field("sourceLang").value).toBe(DEFAULT_SETTINGS.sourceLang);
    expect(field("targetLang").value).toBe(DEFAULT_SETTINGS.targetLang);
    expect(field("model").value).toBe(DEFAULT_SETTINGS.model);
    expect(field("endpoint").value).toBe(DEFAULT_SETTINGS.endpoint);
    expect(status().textContent).toBe("");
  });

  test("preenche os campos com as configurações salvas", async () => {
    stored = { targetLang: "en", model: "phi4:14b" };
    await openPage();
    expect(field("targetLang").value).toBe("en");
    expect(field("model").value).toBe("phi4:14b");
  });

  test("falha ao carregar mostra erro em vermelho", async () => {
    failLoad = true;
    await openPage();
    expect(status().textContent).toBe("Falha ao carregar as configurações.");
    expect(status().style.color).toBe("#b00020");
  });

  test("salva valores válidos normalizados e mostra 'Salvo.'", async () => {
    await openPage();
    field("targetLang").value = "  es  ";
    field("endpoint").value = "http://127.0.0.1:11434/";
    await submit();
    expect(set).toHaveBeenCalledWith({
      ...DEFAULT_SETTINGS,
      targetLang: "es",
      endpoint: "http://127.0.0.1:11434",
    });
    expect(field("targetLang").value).toBe("es");
    expect(field("endpoint").value).toBe("http://127.0.0.1:11434");
    expect(status().textContent).toBe("Salvo.");
    expect(status().style.color).toBe("");
  });

  test("valor inválido não salva e mostra a mensagem do validador", async () => {
    await openPage();
    field("endpoint").value = "http://192.168.0.10:11434";
    await submit();
    expect(set).not.toHaveBeenCalled();
    expect(status().textContent).toBe(
      "O endpoint deve ser localhost ou 127.0.0.1.",
    );
    expect(status().style.color).toBe("#b00020");
  });

  test("um salvamento bem-sucedido limpa o erro anterior", async () => {
    await openPage();
    field("model").value = "nome inválido";
    await submit();
    expect(status().textContent).toBe("Nome de modelo inválido.");
    field("model").value = "qwen3:8b";
    await submit();
    expect(status().textContent).toBe("Salvo.");
    expect(status().style.color).toBe("");
  });
});
