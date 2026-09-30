import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";

export type StubMode = "success" | "403" | "404" | "closed";

export interface OllamaStub {
  endpoint: string;
  setMode(mode: StubMode): void;
  // Cabeçalhos Origin recebidos em /api/chat.
  origins: string[];
  // Todos os caminhos recebidos (qualquer método).
  paths: string[];
  close(): Promise<void>;
}

const ndjson = (content: string, done: boolean) =>
  `${JSON.stringify({ message: { content }, done })}\n`;

// Stub HTTP do Ollama em loopback. No modo "closed" a porta não escuta.
export async function startOllamaStub(): Promise<OllamaStub> {
  let mode: StubMode = "success";
  const origins: string[] = [];
  const paths: string[] = [];

  const create = (): Server =>
    createServer((req, res) => {
      paths.push(`${req.method} ${req.url}`);
      if (req.method === "OPTIONS") {
        res.writeHead(204, {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Headers": "content-type",
          "Access-Control-Allow-Methods": "POST, GET",
        });
        res.end();
        return;
      }
      if (req.url !== "/api/chat") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ models: [] }));
        return;
      }
      origins.push(String(req.headers.origin ?? ""));
      req.resume();
      req.on("end", () => {
        if (mode === "403") {
          res.writeHead(403);
          res.end();
        } else if (mode === "404") {
          res.writeHead(404, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "model 'qwen3:8b' not found" }));
        } else {
          res.writeHead(200, { "Content-Type": "application/x-ndjson" });
          res.write(ndjson("Olá, mundo, ", false));
          res.end(ndjson("isto é uma frase de teste.", true));
        }
      });
    });

  let server = create();
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;

  const listen = (): Promise<void> => {
    server = create();
    return new Promise((resolve) => server.listen(port, "127.0.0.1", resolve));
  };
  const stop = (): Promise<void> =>
    new Promise((resolve) => {
      server.closeAllConnections();
      server.close(() => resolve());
    });

  return {
    endpoint: `http://127.0.0.1:${port}`,
    origins,
    paths,
    async setMode(next) {
      if (next === "closed" && mode !== "closed") await stop();
      else if (next !== "closed" && mode === "closed") await listen();
      mode = next;
    },
    close: () => (mode === "closed" ? Promise.resolve() : stop()),
  } as OllamaStub;
}
