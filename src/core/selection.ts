export interface SelectionInfo {
  text: string;
  rect: DOMRect;
}

interface TextControl {
  tagName: string;
  type?: string;
  value: string;
  selectionStart: number | null;
  selectionEnd: number | null;
  getBoundingClientRect(): DOMRect;
}

export interface SelectionSource {
  activeElement: unknown;
  getSelection(): {
    rangeCount: number;
    toString(): string;
    getRangeAt(index: number): { getBoundingClientRect(): DOMRect };
  } | null;
}

const isTextControl = (el: unknown): el is TextControl => {
  const tag = (el as { tagName?: unknown } | null)?.tagName;
  return tag === "INPUT" || tag === "TEXTAREA";
};

// Lê a seleção, inclusive dentro de input/textarea (fora da Selection API).
export function readSelection(doc: SelectionSource): SelectionInfo | null {
  const active = doc.activeElement;
  if (isTextControl(active)) {
    if (active.type === "password") return null;
    const { selectionStart: start, selectionEnd: end } = active;
    if (typeof start !== "number" || typeof end !== "number") return null;
    const text = active.value.slice(start, end).trim();
    return text === "" ? null : { text, rect: active.getBoundingClientRect() };
  }
  const selection = doc.getSelection();
  const text = selection?.toString().trim() ?? "";
  if (!selection || selection.rangeCount === 0 || text === "") return null;
  return { text, rect: selection.getRangeAt(0).getBoundingClientRect() };
}
