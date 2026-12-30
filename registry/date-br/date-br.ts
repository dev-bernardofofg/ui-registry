import {
  BR_TIME_ZONE,
  DATE_TIME_PATTERN,
  DAY_MS,
  DAY_PATTERN,
  FORMATTERS,
  INSTANT_PATTERN,
  MAX_TIMESTAMP,
  MILLISECOND_DIGITS,
  MIN_TIMESTAMP,
  MONTHS_PER_YEAR,
  NOON_HOUR,
  PART_DIGITS,
  SECOND_MS,
  YEAR_DIGITS,
} from "./date-br.constant";
import type { IDateTimeParts } from "./date-br.interface";

// ui-registry: date-br v0.6.1
const pad = (value: number | string, length = PART_DIGITS) =>
  String(value).padStart(length, "0");

function readFormatter(timeZone: string) {
  const cached = FORMATTERS.get(timeZone);
  if (cached) return cached;
  const formatter = new Intl.DateTimeFormat("en-US", {
    calendar: "gregory",
    numberingSystem: "latn",
    // hour12: false escreveria 24:00 à meia-noite.
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    timeZone,
  });
  FORMATTERS.set(timeZone, formatter);
  return formatter;
}

function readParts(timestamp: number, timeZone: string): IDateTimeParts {
  const parts: Record<string, string> = {};
  for (const { type, value } of readFormatter(timeZone).formatToParts(
    timestamp,
  )) {
    parts[type] = value;
  }
  const { year = "", month, day, hour, minute, second = "" } = parts;
  return {
    day: `${pad(year, YEAR_DIGITS)}-${month}-${day}`,
    time: `${hour}:${minute}`,
    seconds: second,
    wallTimestamp: Date.UTC(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hour),
      Number(minute),
      Number(second),
    ),
  };
}

function assertInsideLimit(timestamp: number, sourceDay: string) {
  if (timestamp >= MIN_TIMESTAMP && timestamp <= MAX_TIMESTAMP) return;
  throw new RangeError(
    `A partir de "${sourceDay}", o resultado sai do limite: o ano vai de 1000 a 9999.`,
  );
}

const toDay = (utcTimestamp: number) => readParts(utcTimestamp, "UTC").day;

function toInstant(timestamp: number, sourceDay: string) {
  assertInsideLimit(timestamp, sourceDay);
  const { day, time, seconds } = readParts(timestamp, "UTC");
  const milliseconds = ((timestamp % SECOND_MS) + SECOND_MS) % SECOND_MS;
  return `${day}T${time}:${seconds}.${pad(milliseconds, MILLISECOND_DIGITS)}Z`;
}

// Quanto o relógio do fuso está à frente do UTC naquele instante.
function readOffset(timestamp: number, timeZone: string) {
  const { wallTimestamp } = readParts(timestamp, timeZone);
  return wallTimestamp - Math.floor(timestamp / SECOND_MS) * SECOND_MS;
}

function toZonedTimestamp(day: string, time: string, timeZone: string) {
  const wallTimestamp = Date.parse(`${day}T${time}:00Z`);
  const offsetBefore = readOffset(wallTimestamp - DAY_MS, timeZone);
  const offsetAfter = readOffset(wallTimestamp + DAY_MS, timeZone);
  const candidates = [
    wallTimestamp - offsetBefore,
    wallTimestamp - offsetAfter,
  ];
  // No fim do horário de verão, a mesma hora acontece duas vezes: vale a primeira.
  const matches = candidates.filter((timestamp) => {
    const parts = readParts(timestamp, timeZone);
    return parts.day === day && parts.time === time;
  });
  if (matches.length > 0) return Math.min(...matches);
  // No começo, uma hora não existe: vale o primeiro instante depois dela.
  return wallTimestamp - offsetBefore;
}

export function isValidDay(day: string) {
  if (!DAY_PATTERN.test(day)) return false;
  const timestamp = Date.parse(day);
  // Date.parse aceita 2026-02-30 e devolve 2 de março: só a volta ao texto revela o erro.
  return !Number.isNaN(timestamp) && toDay(timestamp) === day;
}

export function isValidInstant(instant: string) {
  if (!INSTANT_PATTERN.test(instant)) return false;
  const [day = ""] = instant.split("T");
  return isValidDay(day) && !Number.isNaN(Date.parse(instant));
}

function assertDay(day: string) {
  if (isValidDay(day)) return;
  throw new RangeError(
    `Dia inválido: "${day}". Use AAAA-MM-DD. Para um instante, use toBrDay antes.`,
  );
}

function assertAmount(amount: number) {
  if (Number.isSafeInteger(amount)) return;
  throw new RangeError(
    `Quantidade precisa ser um inteiro. Recebido: ${amount}.`,
  );
}

export function toTimestamp(instant: string) {
  if (isValidInstant(instant)) return Date.parse(instant);
  throw new RangeError(
    `Instante inválido: "${instant}". Use ISO com Z ou deslocamento, como 2026-03-10T22:00:00-03:00.`,
  );
}

export function todayBr(timeZone = BR_TIME_ZONE) {
  return readParts(Date.now(), timeZone).day;
}

export function toBrDay(instant: string, timeZone = BR_TIME_ZONE) {
  return readParts(toTimestamp(instant), timeZone).day;
}

export function startOfBrDay(day: string, timeZone = BR_TIME_ZONE) {
  assertDay(day);
  return toInstant(toZonedTimestamp(day, "00:00", timeZone), day);
}

// Último milissegundo do dia: o dia do horário de verão pode ter 23 ou 25 horas.
export function endOfBrDay(day: string, timeZone = BR_TIME_ZONE) {
  const nextDay = addDays(day, 1);
  return toInstant(toZonedTimestamp(nextDay, "00:00", timeZone) - 1, day);
}

export function addDays(day: string, amount: number) {
  assertDay(day);
  assertAmount(amount);
  const timestamp = Date.parse(day) + amount * DAY_MS;
  assertInsideLimit(timestamp, day);
  return toDay(timestamp);
}

export function addMonths(day: string, amount: number) {
  assertDay(day);
  assertAmount(amount);
  const [year = 0, month = 0, dayOfMonth = 0] = day.split("-").map(Number);
  const monthIndex = year * MONTHS_PER_YEAR + (month - 1) + amount;
  const nextYear = Math.floor(monthIndex / MONTHS_PER_YEAR);
  const nextMonth = monthIndex - nextYear * MONTHS_PER_YEAR + 1;
  assertInsideLimit(Date.UTC(nextYear, nextMonth - 1), day);
  const firstDay = `${pad(nextYear, YEAR_DIGITS)}-${pad(nextMonth)}-01`;

  // De 31/01, um mês depois é o último dia de fevereiro, e não 3 de março.
  const next = addDays(firstDay, dayOfMonth - 1);
  if (next.slice(0, -PART_DIGITS) === firstDay.slice(0, -PART_DIGITS)) {
    return next;
  }
  return addDays(next, -Number(next.slice(-PART_DIGITS)));
}

// AAAA-MM-DDTHH:mm no relógio do fuso, como o input datetime-local usa.
export function toBrDateTime(instant: string, timeZone = BR_TIME_ZONE) {
  const { day, time } = readParts(toTimestamp(instant), timeZone);
  return `${day}T${time}`;
}

export function fromBrDateTime(dateTime: string, timeZone = BR_TIME_ZONE) {
  const [, day = "", hour, minute] = DATE_TIME_PATTERN.exec(dateTime) || [];
  if (!isValidDay(day)) {
    throw new RangeError(
      `Data e hora inválidas: "${dateTime}". Use AAAA-MM-DDTHH:mm, sem fuso.`,
    );
  }
  return toInstant(toZonedTimestamp(day, `${hour}:${minute}`, timeZone), day);
}

// O calendário trabalha com Date no fuso da máquina. Só estas duas funções criam e leem esse Date.
export function toCalendarDate(day: string) {
  assertDay(day);
  const [year = 0, month = 0, dayOfMonth = 0] = day.split("-").map(Number);
  return new Date(year, month - 1, dayOfMonth, NOON_HOUR);
}

export function fromCalendarDate(date: Date) {
  const year = pad(date.getFullYear(), YEAR_DIGITS);
  return `${year}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
