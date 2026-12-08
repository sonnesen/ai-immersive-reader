import { messageFor } from "../core/error-messages";
import type { TranslateResponse } from "../core/messages";
import {
  readSelection as defaultReadSelection,
  type SelectionInfo,
} from "../core/selection";

const STYLE = `
  :host { all: initial; }
  .box { position: absolute; z-index: 2147483647; font: 14px/1.4 system-ui, sans-serif; }
  button { cursor: pointer; border: 1px solid #888; border-radius: 6px; background: #fff; color: #111; padding: 2px 8px; }
  .card { max-width: 360px; background: #fff; color: #111; border: 1px solid #888; border-radius: 8px;
    padding: 8px 10px; box-shadow: 0 2px 10px rgba(0,0,0,.25); white-space: pre-wrap; }
  .error { color: #b00020; }
  .notice { max-width: 360px; margin-top: 4px; font-size: 12px; color: #555; }
`;

const NAVIGATION_KEYS = new Set([
  "Shift",
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "Home",
  "End",
  "PageUp",
  "PageDown",
]);

export interface TranslateUiOptions {
  document: Document;
  sendMessage(message: { type: "translate"; text: string }): Promise<unknown>;
  // "closed" em produção; "open" apenas no build e2e.
  shadowMode?: "open" | "closed";
  readSelection?: () => SelectionInfo | null;
  // Só eventos do usuário (não disparados por scripts da página) movem a UI.
  // Testes com eventos sintéticos injetam `() => true`.
  isTrusted?: (event: Event) => boolean;
}

export function createTranslateUi({
  document: doc,
  sendMessage,
  shadowMode = "closed",
  readSelection = () => defaultReadSelection(doc),
  isTrusted = (event) => event.isTrusted,
}: TranslateUiOptions) {
  const host = doc.createElement("div");
  const shadow = host.attachShadow({ mode: shadowMode });
  const style = doc.createElement("style");
  style.textContent = STYLE;
  const box = doc.createElement("div");
  box.className = "box";
  shadow.append(style, box);
  doc.documentElement.append(host);

  // Remove todos os listeners de uma vez em destroy().
  const listeners = new AbortController();
  const { signal } = listeners;

  // Token de requisição: respostas obsoletas são descartadas.
  let requestId = 0;
  let shownText = "";

  const hide = () => {
    requestId++;
    shownText = "";
    box.replaceChildren();
  };

  const place = (rect: DOMRect) => {
    const view = doc.defaultView;
    box.style.left = `${rect.left + (view?.scrollX ?? 0)}px`;
    box.style.top = `${rect.bottom + (view?.scrollY ?? 0) + 6}px`;
  };

  const showCard = (text: string, isError = false, notice?: string) => {
    const card = doc.createElement("div");
    card.className = isError ? "card error" : "card";
    card.textContent = text;
    box.replaceChildren(card);
    if (notice) {
      const note = doc.createElement("div");
      note.className = "notice";
      note.textContent = notice;
      box.append(note);
    }
  };

  const translate = async (text: string) => {
    const id = ++requestId;
    showCard("Traduzindo…");
    try {
      const res = (await sendMessage({ type: "translate", text })) as
        | TranslateResponse
        | undefined;
      if (id !== requestId) return;
      if (!res) showCard("Sem resposta da extensão.", true);
      else if (res.ok) {
        showCard(
          res.translation,
          false,
          res.truncated
            ? `Texto truncado: traduzidos os primeiros ${res.sentLength} de ${res.originalLength} caracteres.`
            : undefined,
        );
      } else showCard(messageFor(res.code, res.detail), true);
    } catch {
      if (id !== requestId) return;
      showCard("Falha ao contatar a extensão.", true);
    }
  };

  const refresh = () => {
    setTimeout(() => {
      if (signal.aborted) return;
      const info = readSelection();
      if (!info) {
        hide();
        return;
      }
      // Mesmo texto já exibido: não recria a UI.
      if (info.text === shownText && box.hasChildNodes()) return;
      requestId++;
      shownText = info.text;
      place(info.rect);
      const button = doc.createElement("button");
      button.textContent = "Traduzir";
      button.addEventListener("click", (event) => {
        if (isTrusted(event)) translate(info.text);
      });
      box.replaceChildren(button);
    }, 0);
  };

  const fromHost = (event: Event) => event.composedPath().includes(host);

  doc.addEventListener(
    "mouseup",
    (event) => {
      if (!isTrusted(event) || fromHost(event)) return;
      refresh();
    },
    { signal },
  );

  doc.addEventListener(
    "keyup",
    (event) => {
      if (!isTrusted(event) || fromHost(event) || event.key === "Escape")
        return;
      const selectAll =
        (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "a";
      if (NAVIGATION_KEYS.has(event.key) || selectAll) refresh();
    },
    { signal },
  );

  doc.addEventListener(
    "keydown",
    (event) => {
      if (isTrusted(event) && event.key === "Escape") hide();
    },
    { signal },
  );

  // Para quando o contexto do content script é invalidado (extensão
  // recarregada ou atualizada): sem listeners nem host órfãos na página.
  const destroy = () => {
    if (signal.aborted) return;
    listeners.abort();
    hide();
    host.remove();
  };

  return { host, hide, destroy };
}
