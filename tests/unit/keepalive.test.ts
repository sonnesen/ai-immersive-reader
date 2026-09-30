import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { withKeepAlive } from "../../src/platform/keepalive";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

test("chama ping periodicamente e para ao terminar", async () => {
  const ping = vi.fn();
  let finish!: (v: string) => void;
  const promise = withKeepAlive(
    () => new Promise<string>((r) => (finish = r)),
    { ping, intervalMs: 20_000 },
  );
  await vi.advanceTimersByTimeAsync(60_000);
  expect(ping).toHaveBeenCalledTimes(3);
  finish("ok");
  expect(await promise).toBe("ok");
  await vi.advanceTimersByTimeAsync(60_000);
  expect(ping).toHaveBeenCalledTimes(3);
});

test("limpa o intervalo quando fn falha e ignora erro do ping", async () => {
  const ping = vi.fn(() => {
    throw new Error("x");
  });
  await expect(
    withKeepAlive(
      async () => {
        await vi.advanceTimersByTimeAsync(25_000);
        throw new Error("falha");
      },
      { ping, intervalMs: 20_000 },
    ),
  ).rejects.toThrow("falha");
  await vi.advanceTimersByTimeAsync(60_000);
  expect(ping).toHaveBeenCalledTimes(1);
});
