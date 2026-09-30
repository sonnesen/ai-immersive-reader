import { KEEPALIVE_INTERVAL_MS } from "../core/config";

export interface KeepAliveOptions {
  ping: () => unknown;
  intervalMs?: number;
}

// Mantém o service worker MV3 vivo enquanto `fn` executa.
export async function withKeepAlive<T>(
  fn: () => Promise<T>,
  { ping, intervalMs = KEEPALIVE_INTERVAL_MS }: KeepAliveOptions,
): Promise<T> {
  const timer = setInterval(() => {
    Promise.resolve()
      .then(ping)
      .catch(() => {});
  }, intervalMs);
  try {
    return await fn();
  } finally {
    clearInterval(timer);
  }
}
