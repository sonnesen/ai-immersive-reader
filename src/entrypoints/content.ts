import type { TranslateResponse } from "../core/messages";
import { readSelection } from "../core/selection";

const STYLE = `
  :host { all: initial; }
  .box { position: absolute; z-index: 2147483647; font: 14px/1.4 system-ui, sans-serif; }
  button { cursor: pointer; border: 1px solid #888; border-radius: 6px; background: #fff; color: #111; padding: 2px 8px; }
  .card { max-width: 360px; background: #fff; color: #111; border: 1px solid #888; border-radius: 8px;
    padding: 8px 10px; box-shadow: 0 2px 10px rgba(0,0,0,.25); white-space: pre-wrap; }
  .error { color: #b00020; }
  .notice { max-width: 360px; margin-top: 4px; font-size: 12px; color: #555; }
`;

export default defineContentScript({
  matches: ["<all_urls>"],
  main() {
    const host = document.createElement("div");
    const shadow = host.attachShadow({ mode: "closed" });
    const style = document.createElement("style");
    style.textContent = STYLE;
    const box = document.createElement("div");
    box.className = "box";
    shadow.append(style, box);
    document.documentElement.append(host);

    // Token de requisição: respostas obsoletas são descartadas.
    let requestId = 0;

    const hide = () => {
      requestId++;
      box.replaceChildren();
    };

    const place = (rect: DOMRect) => {
      box.style.left = `${rect.left + window.scrollX}px`;
      box.style.top = `${rect.bottom + window.scrollY + 6}px`;
    };

    const showCard = (text: string, isError = false, notice?: string) => {
      const card = document.createElement("div");
      card.className = isError ? "card error" : "card";
      card.textContent = text;
      box.replaceChildren(card);
      if (notice) {
        const note = document.createElement("div");
        note.className = "notice";
        note.textContent = notice;
        box.append(note);
      }
    };

    const translate = async (text: string) => {
      const id = ++requestId;
      showCard("Traduzindo…");
      try {
        const res = (await browser.runtime.sendMessage({
          type: "translate",
          text,
        })) as TranslateResponse | undefined;
        if (id !== requestId) return;
        if (res?.ok) {
          showCard(
            res.translation,
            false,
            res.truncated
              ? `Texto truncado: traduzidos os primeiros ${res.sentLength} de ${res.originalLength} caracteres.`
              : undefined,
          );
        } else showCard(res?.error ?? "Sem resposta da extensão.", true);
      } catch {
        if (id !== requestId) return;
        showCard("Falha ao contatar a extensão.", true);
      }
    };

    document.addEventListener("mouseup", (event) => {
      if (event.composedPath().includes(host)) return;
      setTimeout(() => {
        const info = readSelection(document);
        if (!info) {
          hide();
          return;
        }
        requestId++;
        place(info.rect);
        const button = document.createElement("button");
        button.textContent = "Traduzir";
        button.addEventListener("click", () => translate(info.text));
        box.replaceChildren(button);
      }, 0);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") hide();
    });
  },
});
