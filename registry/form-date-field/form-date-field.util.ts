import { isValidDay, toCalendarDate } from "@/lib/date-br";
import { formatDate } from "@/lib/format-br";

import {
  BR_DATE_PATTERN,
  COMPACT_DATE_PATTERN,
  DIGIT_SLOT,
  FULL_DATE_START_PATTERN,
  ISO_DATE_START_PATTERN,
  LOCAL_REST_PATTERN,
  NON_DIGIT_PATTERN,
  PART_DIGITS,
  SHORT_DATE_START_PATTERN,
  SHORT_PART_PATTERN,
} from "./form-date-field.constant";
import type { DayValue, IDateTyping } from "./form-date-field.interface";

// ui-registry: form-date-field v0.3.0
const padPart = (part: string) => part.padStart(PART_DIGITS, "0");

// Dígito a mais fica no fim: cortar faria uma data errada parecer certa.
export function maskDigits(text: string, mask: string) {
  const digits = text.replace(NON_DIGIT_PATTERN, "");
  let masked = "";
  let used = 0;
  for (const symbol of mask) {
    if (used === digits.length) break;
    if (symbol === DIGIT_SLOT) {
      masked += digits.charAt(used);
      used++;
    } else {
      masked += symbol;
    }
  }
  return masked + digits.slice(used);
}

// O preenchimento automático manda 1990-05-20: pela máscara, viraria 19/90/0520.
export const fromIsoStart = (text: string) =>
  text.replace(ISO_DATE_START_PATTERN, "$3/$2/$1");

export function padTypedPart({ text, caret }: IDateTyping): IDateTyping {
  const before = text.slice(0, caret);
  if (!SHORT_PART_PATTERN.test(before)) return { text, caret };
  const padded = before.replace(SHORT_PART_PATTERN, "$10$2");
  return { text: padded + text.slice(caret), caret: padded.length };
}

// null: o texto colado não tem uma data no começo, e entra como se fosse digitado.
export function toPastedText(text: string, mask: string) {
  const isoText = text.replace(COMPACT_DATE_PATTERN, "$1-$2-$3");
  const dateText = fromIsoStart(isoText).replace(
    SHORT_DATE_START_PATTERN,
    (_match, day: string, month: string, year: string) =>
      `${padPart(day)}/${padPart(month)}/${year}`,
  );
  if (!FULL_DATE_START_PATTERN.test(dateText)) return null;
  // A máscara tira as letras: 01:00Z e 10:30 PM virariam outra hora, sem aviso.
  if (!LOCAL_REST_PATTERN.test(dateText.replace(FULL_DATE_START_PATTERN, ""))) {
    return text.trim();
  }
  return maskDigits(dateText, mask);
}

export const readDay = (value: DayValue) => {
  if (value && isValidDay(value)) return value;
  return "";
};

export function toDayText(value: DayValue) {
  if (!value) return "";
  if (isValidDay(value)) return formatDate(value);
  return value;
}

// Data que não existe fica como texto: o schema recusa, e ela não some nem vira outra.
export function toDayValue(text: string) {
  const day = text.replace(BR_DATE_PATTERN, "$3-$2-$1");
  if (isValidDay(day)) return day;
  return text;
}

// Limite vindo de outro campo pode estar vazio ou pela metade.
export function toCalendarLimit(day: DayValue) {
  const limit = readDay(day);
  if (!limit) return undefined;
  return toCalendarDate(limit);
}
