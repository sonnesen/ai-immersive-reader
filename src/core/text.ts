export interface ClampResult {
  text: string;
  truncated: boolean;
  originalLength: number;
}

const SENTENCE_END = /[.!?…。！？]["'”’)\]]*$/;
const isSpace = (char: string | undefined) =>
  char !== undefined && /\s/.test(char);
const isHighSurrogate = (code: number) => code >= 0xd800 && code <= 0xdbff;

// Corta no último limite de frase ou espaço, sem partir surrogate pairs.
export function clampText(input: string, max: number): ClampResult {
  const originalLength = input.length;
  if (originalLength <= max) {
    return { text: input, truncated: false, originalLength };
  }

  let end = max;
  if (end > 0 && isHighSurrogate(input.charCodeAt(end - 1))) end -= 1;

  // Busca limitada a uma janela no fim, para não descartar quase tudo.
  const windowStart = Math.max(1, end - Math.min(500, Math.floor(max * 0.2)));
  let cut = -1;
  if (isSpace(input[end])) {
    cut = end;
  } else {
    for (let i = end; i >= windowStart; i--) {
      if (
        isSpace(input[i - 1]) &&
        SENTENCE_END.test(input.slice(0, i).trimEnd())
      ) {
        cut = i;
        break;
      }
    }
    if (cut === -1) {
      for (let i = end; i >= windowStart; i--) {
        if (isSpace(input[i - 1])) {
          cut = i;
          break;
        }
      }
    }
    if (cut === -1) cut = end;
  }

  return {
    text: input.slice(0, cut).trimEnd(),
    truncated: true,
    originalLength,
  };
}
