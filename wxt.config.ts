import { defineConfig } from "wxt";

export default defineConfig({
  srcDir: "src",
  manifest: {
    name: "AI Immersive Reader",
    description: "Tradução local de texto selecionado usando Ollama.",
    permissions: ["storage"],
    host_permissions: ["http://localhost/*", "http://127.0.0.1/*"],
  },
});
