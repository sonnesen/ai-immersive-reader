import { afterEach, describe, expect, test, vi } from "vitest";
import {
  ProviderResponseError,
  ProviderUnavailableError,
} from "../../src/core/translation-provider";
import { buildSystemPrompt, OllamaProvider } from "../../src/providers/ollama";

const request = { text: "Hello $5", sourceLang: "en", targetLang: "pt-BR" };
const make = (fetchFn: typeof fetch) =>
  new OllamaProvider({
    endpoint: "http://localhost:11434",
    model: "qwen3:8b",
    fetchFn,
  });
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status });

afterEach(() => vi.unstubAllGlobals());

describe("OllamaProvider", () => {
  test("traduz e envia think:false para o endpoint local", async () => {
    const fetchFn = vi.fn(async () =>
      json({ message: { content: " Olá $5 \n" } }),
    );
    expect(
      await make(fetchFn as unknown as typeof fetch).translate(request),
    ).toBe("Olá $5");
    const [url, init] = fetchFn.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe("http://localhost:11434/api/chat");
    const body = JSON.parse(init.body as string);
    expect(body).toMatchObject({
      model: "qwen3:8b",
      stream: false,
      think: false,
    });
    expect(body.messages[1]).toEqual({ role: "user", content: "Hello $5" });
  });

  test("Ollama offline vira ProviderUnavailableError", async () => {
    const fetchFn = vi.fn(async () => {
      throw new TypeError("fetch failed");
    });
    await expect(
      make(fetchFn as unknown as typeof fetch).translate(request),
    ).rejects.toBeInstanceOf(ProviderUnavailableError);
  });

  test("HTTP de erro genérico vira ProviderUnavailableError", async () => {
    const fetchFn = vi.fn(async () => json({}, 500));
    await expect(
      make(fetchFn as unknown as typeof fetch).translate(request),
    ).rejects.toThrow("HTTP 500");
  });

  test("403 orienta a configurar OLLAMA_ORIGINS", async () => {
    const fetchFn = vi.fn(async () => json({}, 403));
    await expect(
      make(fetchFn as unknown as typeof fetch).translate(request),
    ).rejects.toThrow("OLLAMA_ORIGINS");
  });

  test("404 indica modelo não instalado", async () => {
    const fetchFn = vi.fn(async () => json({}, 404));
    await expect(
      make(fetchFn as unknown as typeof fetch).translate(request),
    ).rejects.toThrow("ollama pull qwen3:8b");
  });

  test("timeout vira ProviderUnavailableError específico", async () => {
    const fetchFn = vi.fn(async () => {
      throw new DOMException("timeout", "TimeoutError");
    });
    const promise = make(fetchFn as unknown as typeof fetch).translate(request);
    await expect(promise).rejects.toBeInstanceOf(ProviderUnavailableError);
    await expect(promise).rejects.toThrow("Tempo esgotado");
  });

  test("JSON inválido vira ProviderResponseError", async () => {
    const fetchFn = vi.fn(async () => new Response("não é json"));
    await expect(
      make(fetchFn as unknown as typeof fetch).translate(request),
    ).rejects.toBeInstanceOf(ProviderResponseError);
  });

  test("campo error no corpo vira ProviderResponseError", async () => {
    const fetchFn = vi.fn(async () => json({ error: "boom" }));
    await expect(
      make(fetchFn as unknown as typeof fetch).translate(request),
    ).rejects.toThrow("boom");
  });

  test("envia redirect:error, signal e temperature 0", async () => {
    const fetchFn = vi.fn(async () => json({ message: { content: "ok" } }));
    await make(fetchFn as unknown as typeof fetch).translate(request);
    const init = (fetchFn.mock.calls[0] as unknown as [string, RequestInit])[1];
    expect(init.redirect).toBe("error");
    expect(init.signal).toBeInstanceOf(AbortSignal);
    expect(JSON.parse(init.body as string).options).toEqual({ temperature: 0 });
  });

  test("endpoint fora de loopback é recusado no construtor", () => {
    expect(
      () => new OllamaProvider({ endpoint: "http://evil.com", model: "m" }),
    ).toThrow(ProviderUnavailableError);
  });

  test("usa o fetch global sem perder o this", async () => {
    const globalFetch = vi.fn(async () => json({ message: { content: "ok" } }));
    vi.stubGlobal("fetch", globalFetch);
    const provider = new OllamaProvider({
      endpoint: "http://localhost:11434",
      model: "qwen3:8b",
    });
    expect(await provider.translate(request)).toBe("ok");
    expect(globalFetch).toHaveBeenCalledOnce();
  });

  test("resposta vazia vira ProviderResponseError", async () => {
    const fetchFn = vi.fn(async () => json({ message: { content: "  " } }));
    await expect(
      make(fetchFn as unknown as typeof fetch).translate(request),
    ).rejects.toBeInstanceOf(ProviderResponseError);
  });

  test("prompt trata origem automática", () => {
    expect(
      buildSystemPrompt({ sourceLang: "auto", targetLang: "pt-BR" }),
    ).toContain("detect it");
  });
});
