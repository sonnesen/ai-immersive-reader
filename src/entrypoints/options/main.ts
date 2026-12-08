import { parseSettingsForm, type Settings } from "../../core/config";
import { loadSettings, saveSettings } from "../../platform/settings-storage";

const keys: (keyof Settings)[] = [
  "sourceLang",
  "targetLang",
  "model",
  "endpoint",
];
const field = (key: keyof Settings): HTMLInputElement => {
  const element = document.getElementById(key);
  if (!(element instanceof HTMLInputElement)) {
    throw new Error(`Campo de configuração ausente: ${key}`);
  }
  return element;
};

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
      const next = parseSettingsForm(
        Object.fromEntries(
          keys.map((key) => [key, field(key).value]),
        ) as Record<keyof Settings, string>,
      );
      await saveSettings(next);
      for (const key of keys) field(key).value = next[key];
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
