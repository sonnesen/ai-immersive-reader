import { describe, expect, test } from "vitest";
import { parseOllamaEndpoint } from "../../src/core/endpoint";

describe("parseOllamaEndpoint", () => {
  test.each([
    ["http://localhost:11434", "http://localhost:11434"],
    ["http://127.0.0.1:11434", "http://127.0.0.1:11434"],
    ["http://localhost", "http://localhost"],
    ["http://LOCALHOST:8080/", "http://localhost:8080"],
    ["  http://127.0.0.1:9999  ", "http://127.0.0.1:9999"],
  ])("aceita %s", (input, expected) => {
    expect(parseOllamaEndpoint(input)).toBe(expected);
  });

  test.each([
    "",
    "not a url",
    "localhost:11434",
    "https://localhost:11434",
    "http://localhost.evil.com:11434",
    "http://127.0.0.1.nip.io",
    "http://evil.com",
    "http://192.168.0.10:11434",
    "http://[::1]:11434",
    "http://user:pass@localhost:11434",
    "http://user@localhost:11434",
    "http://localhost:11434/api",
    "http://localhost:11434/?x=1",
    "http://localhost:11434/#h",
    "ftp://localhost",
  ])("rejeita %s", (input) => {
    expect(() => parseOllamaEndpoint(input)).toThrow();
  });
});
