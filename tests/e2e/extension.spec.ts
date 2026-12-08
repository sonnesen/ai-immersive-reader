import { resolve } from "node:path";
import {
  type BrowserContext,
  chromium,
  expect,
  type Page,
  test,
} from "@playwright/test";
import { type OllamaStub, startOllamaStub } from "./fixtures/ollama-stub";
import { startPageServer } from "./fixtures/page-server";

// Faz o context.on("request") incluir requisições do service worker.
process.env.PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS = "1";

const EXTENSION = resolve(".output/chrome-mv3-e2e");
const LOOPBACK = new Set(["127.0.0.1", "localhost"]);

let context: BrowserContext;
let stub: OllamaStub;
let pageServer: Awaited<ReturnType<typeof startPageServer>>;
const requestedUrls: string[] = [];
let serviceWorkerRequests = 0;

test.describe.configure({ mode: "serial" });

test.beforeAll(async () => {
  stub = await startOllamaStub();
  pageServer = await startPageServer();
  context = await chromium.launchPersistentContext("", {
    headless: false,
    executablePath: process.env.E2E_CHROMIUM_PATH || undefined,
    args: [
      `--disable-extensions-except=${EXTENSION}`,
      `--load-extension=${EXTENSION}`,
    ],
  });
  // Com PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS=1 o Playwright também
  // emite as requisições feitas pelo service worker da extensão.
  context.on("request", (request) => {
    requestedUrls.push(request.url());
    if (request.serviceWorker()) serviceWorkerRequests++;
  });

  const worker =
    context.serviceWorkers()[0] ??
    (await context.waitForEvent("serviceworker"));
  // Grava o endpoint do stub diretamente no storage da extensão.
  await worker.evaluate(
    (endpoint) =>
      (
        globalThis as unknown as {
          chrome: { storage: { local: { set(o: object): Promise<void> } } };
        }
      ).chrome.storage.local.set({ endpoint }),
    stub.endpoint,
  );
});

test.afterAll(async () => {
  await context?.close();
  await stub?.close();
  await pageServer?.close();
});

async function selectAndOpen(): Promise<Page> {
  const page = await context.newPage();
  await page.goto(pageServer.url);
  // Clique triplo real: seleciona o parágrafo e gera um mouseup confiável
  // (a UI ignora eventos sintéticos disparados pela página).
  await page.locator("#text").click({ clickCount: 3 });
  await page.getByRole("button", { name: "Traduzir" }).click();
  return page;
}

test("caminho feliz: traduz e registra latência", async () => {
  await stub.setMode("success");
  const start = Date.now();
  const page = await selectAndOpen();
  await expect(page.locator(".card")).toContainText("Olá, mundo");
  const latencyMs = Date.now() - start;
  console.log(`latência e2e (caminho feliz): ${latencyMs} ms`);
  test.info().annotations.push({
    type: "latency-ms",
    description: String(latencyMs),
  });
  expect(stub.origins.at(-1)).toMatch(/^chrome-extension:\/\//);
  await page.close();
});

test("403 orienta OLLAMA_ORIGINS", async () => {
  await stub.setMode("403");
  const page = await selectAndOpen();
  await expect(page.locator(".card.error")).toContainText("OLLAMA_ORIGINS");
  await page.close();
});

test("Ollama fechado mostra erro de conexão", async () => {
  await stub.setMode("closed");
  const page = await selectAndOpen();
  await expect(page.locator(".card.error")).toContainText(
    "Não foi possível conectar ao Ollama",
  );
  await page.close();
});

test("nenhuma requisição fora de loopback", async () => {
  const external = requestedUrls.filter((raw) => {
    const url = new URL(raw);
    if (!["http:", "https:", "ws:", "wss:"].includes(url.protocol))
      return false;
    return !LOOPBACK.has(url.hostname);
  });
  expect(external).toEqual([]);
  expect(requestedUrls.length).toBeGreaterThan(0);
  // O stub só deve ter recebido chamadas de tradução (POST /api/chat).
  expect(stub.paths.length).toBeGreaterThan(0);
  expect(new Set(stub.paths)).toEqual(new Set(["POST /api/chat"]));
  test.info().annotations.push({
    type: "service-worker-requests",
    description: String(serviceWorkerRequests),
  });
});
