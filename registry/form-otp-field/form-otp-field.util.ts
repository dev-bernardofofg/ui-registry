import { NON_DIGIT_PATTERN } from "./form-otp-field.constant";
import type { ICodeChange } from "./form-otp-field.interface";

// ui-registry: form-otp-field v0.4.0
// "123 456" e "123-456": sem isto, o input-otp recusa a colagem inteira.
export const toCode = (text: string) => text.replace(NON_DIGIT_PATTERN, "");

// Completou ou foi trocado de uma vez, como no preenchimento automático.
// Um número só trocado é correção: enviar aí gastaria uma tentativa antes do próximo ajuste.
export function isNewCode({ code, nextCode, length }: ICodeChange) {
  if (nextCode.length !== length) return false;
  if (code.length < length) return true;
  const changed = [...nextCode].filter(
    (digit, position) => digit !== code[position],
  );
  return changed.length > 1;
}
