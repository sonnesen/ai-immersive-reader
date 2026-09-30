const ALLOWED_HOSTS = new Set(["localhost", "127.0.0.1"]);

// ADR-0003: única política de endpoint. Devolve url.origin ou lança erro.
export function parseOllamaEndpoint(input: string): string {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    throw new Error("Endpoint inválido.");
  }
  if (url.protocol !== "http:") {
    throw new Error("O endpoint deve usar http.");
  }
  if (!ALLOWED_HOSTS.has(url.hostname.toLowerCase())) {
    throw new Error("O endpoint deve ser localhost ou 127.0.0.1.");
  }
  if (url.username !== "" || url.password !== "") {
    throw new Error("O endpoint não pode conter usuário ou senha.");
  }
  if (url.pathname !== "/" || url.search !== "" || url.hash !== "") {
    throw new Error("O endpoint não pode conter caminho, query ou hash.");
  }
  return url.origin;
}
