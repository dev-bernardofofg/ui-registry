import { toDayText, toDayValue } from "@/components/form/form-date-field.util";
import {
  fromBrDateTime,
  isValidDay,
  isValidInstant,
  toBrDateTime,
} from "@/lib/date-br";

import {
  BR_DATE_TIME_PATTERN,
  DATE_PART_LENGTH,
  FIRST_DAY,
  LAST_DAY,
} from "./form-datetime-field.constant";
import type { InstantValue } from "./form-datetime-field.interface";

// ui-registry: form-datetime-field v0.4.0
export function toDateTimeText(value: InstantValue, timeZone: string) {
  if (!value) return "";
  if (!isValidInstant(value)) return value;
  const [day, time] = toBrDateTime(value, timeZone).split("T");
  return `${toDayText(day)} ${time}`;
}

const isInsideLimit = (day: string) =>
  isValidDay(day) && day >= FIRST_DAY && day <= LAST_DAY;

// Instante colado já diz o fuso: só passa para UTC.
function toUtcInstant(instant: string) {
  if (!isInsideLimit(readInstantDay(instant, "UTC"))) return instant;
  return fromBrDateTime(toBrDateTime(instant, "UTC"), "UTC");
}

export function toInstantValue(text: string, timeZone: string) {
  if (isValidInstant(text)) return toUtcInstant(text);
  const [, dateText = "", hour, minute] = BR_DATE_TIME_PATTERN.exec(text) || [];
  const day = toDayValue(dateText);
  if (!isInsideLimit(day)) return text;

  const dateTime = `${day}T${hour}:${minute}`;
  const instant = fromBrDateTime(dateTime, timeZone);
  // Hora pulada pelo horário de verão: sem isto, o campo trocaria o que a pessoa digitou.
  if (toBrDateTime(instant, timeZone) !== dateTime) return text;
  return instant;
}

export const readInstantDay = (value: InstantValue, timeZone: string) => {
  if (!value || !isValidInstant(value)) return "";
  const [day = ""] = toBrDateTime(value, timeZone).split("T");
  return day;
};

// Troca o dia e mantém a hora que já estava no texto.
export const replaceDay = (text: string, day: string) =>
  `${toDayText(day)} ${text.slice(DATE_PART_LENGTH)}`.trim();
