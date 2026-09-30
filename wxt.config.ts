import { defineConfig } from "wxt";

export default defineConfig({
  srcDir: "src",
  manifest: {
    name: "AI Immersive Reader",
    description: "Tradução local de texto selecionado usando Ollama.",
    permissions: ["storage", "activeTab"],
    host_permissions: ["http://localhost:11434/*"],
  },
});
