import { createTranslateUi } from "../content/translate-ui";

export default defineContentScript({
  matches: ["<all_urls>"],
  main() {
    createTranslateUi({
      document,
      sendMessage: (message) => browser.runtime.sendMessage(message),
      // Shadow root aberto apenas no build e2e (`wxt build --mode e2e`).
      shadowMode: import.meta.env.WXT_E2E ? "open" : "closed",
    });
  },
});
