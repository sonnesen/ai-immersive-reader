import { loadSettings, type Settings, saveSettings } from "../../core/config";
import { parseOllamaEndpoint } from "../../core/endpoint";

const keys: (keyof Settings)[] = [
  "sourceLang",
  "targetLang",
  "model",
  "endpoint",
];
const field = (key: keyof Settings) =>
  document.getElementById(key) as HTMLInputElement;

async function init() {
  const status = document.getElementById("status");
  const setStatus = (text: string, isError = false) => {
    if (!status) return;
    status.textContent = text;
    status.style.color = isError ? "#b00020" : "";
  };

  try {
    const settings = await loadSettings();
    for (const key of keys) field(key).value = settings[key];
  } catch {
    setStatus("Falha ao carregar as configurações.", true);
  }

  document.getElementById("form")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    setStatus("");
    try {
      const next = Object.fromEntries(
        keys.map((key) => [key, field(key).value.trim()]),
      ) as unknown as Settings;
      next.endpoint = parseOllamaEndpoint(next.endpoint);
      await saveSettings(next);
      field("endpoint").value = next.endpoint;
      setStatus("Salvo.");
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "Falha ao salvar.",
        true,
      );
    }
  });
}

init();
