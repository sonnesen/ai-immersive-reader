import { expect, test, vi } from "vitest";
import { DEFAULT_SETTINGS } from "../../src/core/config";
import type { TranslateResponse } from "../../src/core/messages";
import {
  type RuntimeLike,
  registerTranslateListener,
} from "../../src/platform/messaging";

function setup(keepAlive?: <T>(fn: () => Promise<T>) => Promise<T>) {
  let listener!: Parameters<RuntimeLike["onMessage"]["addListener"]>[0];
  const runtime: RuntimeLike = {
    id: "ext",
    onMessage: { addListener: (l) => (listener = l) },
  };
  registerTranslateListener(
    runtime,
    {
      loadSettings: async () => DEFAULT_SETTINGS,
      createProvider: () => ({ translate: async (r) => `T:${r.text}` }),
    },
    keepAlive,
  );
  return listener;
}

test("tipo desconhecido não responde", () => {
  const send = vi.fn();
  expect(setup()({ type: "x" }, { id: "ext" }, send)).toBe(false);
  expect(send).not.toHaveBeenCalled();
});

test("remetente errado é recusado", async () => {
  const listener = setup();
  const res = await new Promise<TranslateResponse>((resolve) => {
    expect(
      listener({ type: "translate", text: "oi" }, { id: "outro" }, resolve),
    ).toBe(true);
  });
  expect(res).toEqual({ ok: false, code: "unauthorized_sender" });
});

test("responde de forma assíncrona e usa keepalive", async () => {
  let calls = 0;
  const keepAlive = <T>(fn: () => Promise<T>) => {
    calls++;
    return fn();
  };
  const listener = setup(keepAlive);
  const res = await new Promise<TranslateResponse>((resolve) => {
    expect(
      listener({ type: "translate", text: "oi" }, { id: "ext" }, resolve),
    ).toBe(true);
  });
  expect(res).toMatchObject({ ok: true, translation: "T:oi" });
  expect(calls).toBe(1);
});

test("falha no keepalive responde erro em vez de deixar a página sem resposta", async () => {
  const keepAlive = <T>(_fn: () => Promise<T>): Promise<T> =>
    Promise.reject(new Error("keepalive falhou"));
  const listener = setup(keepAlive);
  const send = vi.fn();
  expect(listener({ type: "translate", text: "oi" }, { id: "ext" }, send)).toBe(
    true,
  );
  await vi.waitFor(() =>
    expect(send).toHaveBeenCalledWith({ ok: false, code: "unknown" }),
  );
  expect(send).toHaveBeenCalledTimes(1);
});
