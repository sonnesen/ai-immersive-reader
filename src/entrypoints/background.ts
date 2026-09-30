import { loadSettings } from "../core/config";
import { handleMessage } from "../core/translate-handler";
import { OllamaProvider } from "../providers/ollama";

const deps = {
  loadSettings,
  createProvider: (settings: { endpoint: string; model: string }) =>
    new OllamaProvider({ endpoint: settings.endpoint, model: settings.model }),
};

export default defineBackground(() => {
  browser.runtime.onMessage.addListener(
    (message: unknown, sender, sendResponse) => {
      const result = handleMessage(
        message,
        sender.id,
        browser.runtime.id,
        deps,
      );
      if (!result) return false;
      result.then(sendResponse);
      return true;
    },
  );
});
