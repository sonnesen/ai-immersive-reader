import { withKeepAlive } from "../platform/keepalive";
import { registerTranslateListener } from "../platform/messaging";
import { loadSettings } from "../platform/settings-storage";
import { createProvider } from "../providers/create-provider";

export default defineBackground(() => {
  registerTranslateListener(
    browser.runtime,
    { loadSettings, createProvider },
    (fn) =>
      withKeepAlive(fn, { ping: () => browser.runtime.getPlatformInfo() }),
  );
});
