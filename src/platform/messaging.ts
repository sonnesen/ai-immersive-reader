import type { TranslateResponse } from "../core/messages";
import { handleMessage, type TranslateDeps } from "../core/translate-handler";

export interface RuntimeLike {
  id: string;
  onMessage: {
    addListener(
      listener: (
        message: unknown,
        sender: { id?: string },
        sendResponse: (response: TranslateResponse) => void,
      ) => boolean | undefined,
    ): void;
  };
}

export function registerTranslateListener(
  runtime: RuntimeLike,
  deps: TranslateDeps,
  keepAlive: <T>(fn: () => Promise<T>) => Promise<T> = (fn) => fn(),
): void {
  runtime.onMessage.addListener((message, sender, sendResponse) => {
    // Só a validação/keepalive ficam aqui; a lógica está em handleMessage.
    const result = handleMessage(message, sender.id, runtime.id, deps);
    if (!result) return false;
    // Sem o segundo argumento, uma falha aqui ficava sem tratamento e a página sem resposta.
    keepAlive(() => result).then(sendResponse, () =>
      sendResponse({ ok: false, code: "unknown" }),
    );
    return true;
  });
}
