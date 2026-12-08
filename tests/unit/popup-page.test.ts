// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, test, vi } from "vitest";

// Página real do popup, sem a tag <script> (o módulo é importado pelo teste).
const html = readFileSync(
  resolve(__dirname, "../../src/entrypoints/popup/index.html"),
  "utf8",
);
const body = (html.match(/<body>([\s\S]*)<\/body>/)?.[1] ?? "").replace(
  /<script[\s\S]*?<\/script>/,
  "",
);

const openOptionsPage = vi.fn<() => Promise<void>>();
const close = vi.fn();
const flush = () => new Promise((r) => setTimeout(r, 0));

async function openPopup() {
  document.body.innerHTML = body;
  Object.assign(globalThis, { browser: { runtime: { openOptionsPage } } });
  vi.spyOn(window, "close").mockImplementation(close);
  vi.resetModules();
  await import("../../src/entrypoints/popup/main");
}

async function clickOptions() {
  (document.getElementById("options") as HTMLButtonElement).click();
  await flush();
}

beforeEach(() => {
  openOptionsPage.mockReset();
  close.mockReset();
});

describe("popup", () => {
  test("o botão Opções abre a página de opções e fecha o popup", async () => {
    openOptionsPage.mockResolvedValue(undefined);
    await openPopup();
    await clickOptions();
    expect(openOptionsPage).toHaveBeenCalledTimes(1);
    expect(close).toHaveBeenCalledTimes(1);
  });

  test("falha ao abrir as opções mantém o popup aberto com aviso", async () => {
    openOptionsPage.mockRejectedValue(new Error("sem página de opções"));
    await openPopup();
    await clickOptions();
    expect(close).not.toHaveBeenCalled();
    const status = document.getElementById("status");
    expect(status?.textContent).toBe("Não foi possível abrir as opções.");
    expect(status?.getAttribute("role")).toBe("alert");
  });
});
