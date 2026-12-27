import {
  AREA_CODES,
  AREA_CODE_LENGTH,
  ASCII_ZERO,
  CHECK_DIGIT_FIRST_WEIGHT,
  CHECK_DIGIT_MODULO,
  CHECK_DIGITS_LENGTH,
  CNPJ_PATTERN,
  CNPJ_WEIGHT_CYCLE,
  COUNTRY_PREFIX_PATTERN,
  CPF_PATTERN,
  CPF_WEIGHT_CYCLE,
  CURRENCY_FORMATTER,
  DEFAULT_TIME_ZONE,
  DOCUMENT_LABEL_PATTERN,
  DOCUMENT_MASK_PATTERN,
  ISO_DATE_PATTERN,
  ISO_INSTANT_PATTERN,
  LANDLINE_PATTERN,
  MOBILE_PATTERN,
  NEGATIVE_ZERO_CURRENCY,
  PHONE_COUNTRY_CODE_PATTERN,
  PHONE_MASK_PATTERN,
  REPEATED_CHARACTER_PATTERN,
  ZERO_CURRENCY,
} from "./format-br.constant";

// ui-registry: format-br v0.3.0
function formatInTimeZone(value: number | Date, timeZone: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone,
  }).format(value);
}

function isRealIsoDate(value: string) {
  const parts = ISO_DATE_PATTERN.exec(value);
  if (!parts) return false;

  const timestamp = Date.parse(value);
  if (Number.isNaN(timestamp)) return false;

  // Date.parse aceita 2026-02-30 e devolve 2 de março: só a volta ao texto revela o erro.
  const [, year, month, day] = parts;
  return formatInTimeZone(timestamp, "UTC") === `${day}/${month}/${year}`;
}

function calculateCheckDigit(base: string, weightCycle: number) {
  let sum = 0;
  for (let index = 0; index < base.length; index++) {
    const characterValue =
      base.charCodeAt(base.length - 1 - index) - ASCII_ZERO;
    sum += characterValue * (CHECK_DIGIT_FIRST_WEIGHT + (index % weightCycle));
  }

  const remainder = sum % CHECK_DIGIT_MODULO;
  if (remainder < CHECK_DIGIT_FIRST_WEIGHT) return 0;
  return CHECK_DIGIT_MODULO - remainder;
}

function hasValidCheckDigits(document: string, weightCycle: number) {
  const base = document.slice(0, -CHECK_DIGITS_LENGTH);
  const firstDigit = calculateCheckDigit(base, weightCycle);
  const secondDigit = calculateCheckDigit(`${base}${firstDigit}`, weightCycle);
  return document === `${base}${firstDigit}${secondDigit}`;
}

export function normalizeDocument(value: string) {
  return value
    .replace(DOCUMENT_LABEL_PATTERN, "")
    .replace(DOCUMENT_MASK_PATTERN, "")
    .toUpperCase();
}

export function normalizePhone(value: string) {
  const phone = value.replace(PHONE_MASK_PATTERN, "");
  if (!COUNTRY_PREFIX_PATTERN.test(value)) return phone;
  return phone.replace(PHONE_COUNTRY_CODE_PATTERN, "");
}

// O Intl separa "R$" do número com espaço inquebrável (U+00A0), não com espaço comum.
export function formatCurrency(value: number | null | undefined) {
  if (typeof value !== "number" || !Number.isFinite(value)) return "";

  const formatted = CURRENCY_FORMATTER.format(value);
  if (formatted === NEGATIVE_ZERO_CURRENCY) return ZERO_CURRENCY;
  return formatted;
}

export function formatDate(
  value: string | Date | null | undefined,
  timeZone = DEFAULT_TIME_ZONE,
) {
  if (!value) return "";
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return "";
    return formatInTimeZone(value, timeZone);
  }

  if (!isValidDate(value)) return value;
  // Data sem hora é meia-noite UTC: em outro fuso, mostraria o dia anterior.
  if (ISO_DATE_PATTERN.test(value)) {
    return formatInTimeZone(Date.parse(value), "UTC");
  }
  return formatInTimeZone(Date.parse(value), timeZone);
}

export function isValidDate(value: string) {
  const instant = ISO_INSTANT_PATTERN.exec(value);
  if (!instant) return isRealIsoDate(value);

  const [, date = ""] = instant;
  return isRealIsoDate(date) && !Number.isNaN(Date.parse(value));
}

export function formatCpf(value: string | null | undefined) {
  if (!value) return "";
  const document = normalizeDocument(value);
  if (!CPF_PATTERN.test(document)) return value;
  return document.replace(CPF_PATTERN, "$1.$2.$3-$4");
}

export function isValidCpf(value: string) {
  const document = normalizeDocument(value);
  if (!CPF_PATTERN.test(document)) return false;
  if (REPEATED_CHARACTER_PATTERN.test(document)) return false;
  return hasValidCheckDigits(document, CPF_WEIGHT_CYCLE);
}

export function formatCnpj(value: string | null | undefined) {
  if (!value) return "";
  const document = normalizeDocument(value);
  if (!CNPJ_PATTERN.test(document)) return value;
  return document.replace(CNPJ_PATTERN, "$1.$2.$3/$4-$5");
}

export function isValidCnpj(value: string) {
  const document = normalizeDocument(value);
  if (!CNPJ_PATTERN.test(document)) return false;
  if (REPEATED_CHARACTER_PATTERN.test(document)) return false;
  return hasValidCheckDigits(document, CNPJ_WEIGHT_CYCLE);
}

export function formatPhone(value: string | null | undefined) {
  if (!value) return "";
  const phone = normalizePhone(value);
  if (MOBILE_PATTERN.test(phone)) {
    return phone.replace(MOBILE_PATTERN, "($1) $2-$3");
  }
  if (LANDLINE_PATTERN.test(phone)) {
    return phone.replace(LANDLINE_PATTERN, "($1) $2-$3");
  }
  return value;
}

export function isValidPhone(value: string) {
  const phone = normalizePhone(value);
  if (!AREA_CODES.includes(phone.slice(0, AREA_CODE_LENGTH))) return false;
  return MOBILE_PATTERN.test(phone) || LANDLINE_PATTERN.test(phone);
}
