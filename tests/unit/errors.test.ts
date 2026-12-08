import { describe, expect, test } from "vitest";
import { messageFor } from "../../src/core/error-messages";
import {
  type ErrorCode,
  InvalidConfigError,
  ModelNotFoundError,
  OriginForbiddenError,
  ProviderError,
  ProviderResponseError,
  ProviderTimeoutError,
  ProviderUnavailableError,
} from "../../src/core/errors";
import * as legacy from "../../src/core/translation-provider";

describe("erros tipados", () => {
  test.each([
    [new OriginForbiddenError(), "origin_forbidden"],
    [new ModelNotFoundError("m"), "model_not_found"],
    [new ProviderTimeoutError(), "timeout"],
    [new ProviderUnavailableError("HTTP 500"), "unavailable"],
    [new ProviderResponseError(), "invalid_response"],
    [new InvalidConfigError(), "invalid_config"],
  ])("%o tem código %s", (error, code) => {
    expect(error).toBeInstanceOf(ProviderError);
    expect(error).toBeInstanceOf(Error);
    expect(error.code).toBe(code);
  });

  test("ModelNotFoundError guarda o modelo em detail", () => {
    expect(new ModelNotFoundError("qwen3:8b").detail).toBe("qwen3:8b");
  });

  test("nomes antigos continuam exportados", () => {
    expect(legacy.ProviderUnavailableError).toBe(ProviderUnavailableError);
    expect(legacy.ProviderResponseError).toBe(ProviderResponseError);
  });
});

describe("messageFor", () => {
  test("403 orienta OLLAMA_ORIGINS", () => {
    expect(messageFor("origin_forbidden")).toContain("OLLAMA_ORIGINS");
  });
  test("403 orienta o ID da extensão, não o curinga chrome-extension://*", () => {
    // O curinga libera o Ollama para qualquer extensão instalada (README).
    const message = messageFor("origin_forbidden");
    expect(message).not.toContain("chrome-extension://*");
    expect(message).toContain("chrome-extension://<ID da extensão>");
  });
  test("404 orienta ollama pull", () => {
    expect(messageFor("model_not_found", "qwen3:8b")).toContain(
      "ollama pull qwen3:8b",
    );
  });
  test("todos os códigos têm mensagem não vazia", () => {
    const codes: ErrorCode[] = [
      "origin_forbidden",
      "model_not_found",
      "timeout",
      "unavailable",
      "invalid_response",
      "invalid_config",
      "invalid_text",
      "unauthorized_sender",
      "unknown",
    ];
    for (const code of codes)
      expect(messageFor(code).length).toBeGreaterThan(5);
  });
});
