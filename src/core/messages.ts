import type { ErrorCode } from "./errors";

export interface TranslateMessage {
  type: "translate";
  text: string;
}

export type TranslateResponse =
  | {
      ok: true;
      translation: string;
      truncated: boolean;
      // Tamanho do texto original selecionado.
      originalLength: number;
      // Tamanho do trecho efetivamente enviado para tradução.
      sentLength: number;
    }
  | { ok: false; code: ErrorCode; detail?: string };
