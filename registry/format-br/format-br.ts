import {
  AREA_CODES,
  AREA_CODE_LENGTH,
  ASCII_ZERO,
  CEP_LABEL_PATTERN,
  CEP_MASK,
  CEP_PATTERN,
  CEP_SEPARATOR_PATTERN,
  CHECK_DIGIT_FIRST_WEIGHT,
  CHECK_DIGIT_MODULO,
  CHECK_DIGITS_LENGTH,
  CNPJ_MASK,
  CNPJ_PATTERN,
  CNPJ_WEIGHT_CYCLE,
  COUNTRY_PREFIX_PATTERN,
  CPF_LENGTH,
  CPF_MASK,
  CPF_PATTERN,
  CPF_WEIGHT_CYCLE,
  CURRENCY_FORMATTER,
  DATE_FORMATTERS,
  DEFAULT_TIME_ZONE,
  DIGITS_PATTERN,
  DOCUMENT_LABEL_PATTERN,
  DOCUMENT_MASK_PATTERN,
  INVALID_CEP_START,
  ISO_DATE_PATTERN,
  ISO_INSTANT_PATTERN,
  LANDLINE_MASK,
  LANDLINE_PATTERN,
  MASK_SLOT,
  MOBILE_FIRST_DIGIT,
  MOBILE_MASK,
  MOBILE_PATTERN,
  NEGATIVE_ZERO_CURRENCY,
  NEGATIVE_ZERO_NUMBER,
  NUMBER_FORMATTER,
  PARTIAL_DOCUMENT_PATTERN,
  PHONE_COUNTRY_CODE_PATTERN,
  PHONE_MASK_PATTERN,
  REPEATED_CHARACTER_PATTERN,
  TIME_FORMATTERS,
  ZERO_CURRENCY,
  ZERO_NUMBER,
} from "./format-br.constant";

// ui-registry: format-br v0.6.0
function readDateFormatter(timeZone: string) {
  const cached = DATE_FORMATTERS.get(timeZone);
  if (cached) return cached;
  const formatter = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone,
  });
  DATE_FORMATTERS.set(timeZone, formatter);
  return formatter;
}

function readTimeFormatter(timeZone: string) {
  const cached = TIME_FORMATTERS.get(timeZone);
  if (cached) return cached;
  const formatter = new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    // hour12: false escreveria 24:00 à meia-noite em parte dos navegadores.
    hourCycle: "h23",
    timeZone,
  });
  TIME_FORMATTERS.set(timeZone, formatter);
  return formatter;
}

const formatInTimeZone = (value: number | Date, timeZone: string) =>
  readDateFormatter(timeZone).format(value);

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

// O que passa do tamanho fica no fim: cortar faria um dado inválido parecer válido.
function fillMask(characters: string, mask: string) {
  let filled = "";
  let used = 0;
  for (const symbol of mask) {
    if (used === characters.length) break;
    if (symbol === MASK_SLOT) {
      filled += characters.charAt(used);
      used++;
    } else {
      filled += symbol;
    }
  }
  return filled + characters.slice(used);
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

export function normalizeCep(value: string) {
  return value
    .replace(CEP_LABEL_PATTERN, "")
    .replace(CEP_SEPARATOR_PATTERN, "");
}

// O Intl separa "R$" do número com espaço inquebrável (U+00A0), não com espaço comum.
export function formatCurrency(value: number | null | undefined) {
  if (typeof value !== "number" || !Number.isFinite(value)) return "";

  const formatted = CURRENCY_FORMATTER.format(value);
  if (formatted === NEGATIVE_ZERO_CURRENCY) return ZERO_CURRENCY;
  return formatted;
}

// Até 3 casas decimais, com ponto de milhar.
export function formatNumber(value: number | null | undefined) {
  if (typeof value !== "number" || !Number.isFinite(value)) return "";

  const formatted = NUMBER_FORMATTER.format(value);
  if (formatted === NEGATIVE_ZERO_NUMBER) return ZERO_NUMBER;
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

export function formatDateTime(
  value: string | Date | null | undefined,
  timeZone = DEFAULT_TIME_ZONE,
) {
  const date = formatDate(value, timeZone);
  // Data sem hora fica só com o dia, e texto inválido volta sem mudança.
  if (!value || !date) return date;
  if (value instanceof Date) {
    return `${date} ${readTimeFormatter(timeZone).format(value)}`;
  }
  if (ISO_DATE_PATTERN.test(value) || !isValidDate(value)) return date;
  return `${date} ${readTimeFormatter(timeZone).format(Date.parse(value))}`;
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

export function formatDocument(value: string | null | undefined) {
  if (!value) return "";
  if (CPF_PATTERN.test(normalizeDocument(value))) return formatCpf(value);
  return formatCnpj(value);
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

export function formatCep(value: string | null | undefined) {
  if (!value) return "";
  const cep = normalizeCep(value);
  if (!CEP_PATTERN.test(cep)) return value;
  return cep.replace(CEP_PATTERN, "$1-$2");
}

export function isValidCep(value: string) {
  const cep = normalizeCep(value);
  return CEP_PATTERN.test(cep) && !cep.startsWith(INVALID_CEP_START);
}

// As funções mask* aceitam valor parcial, para usar a cada tecla. Texto com caractere que o dado
// não tem volta sem mudança, como nas format*: o schema acusa.
export function maskCpf(value: string) {
  const document = normalizeDocument(value);
  if (!DIGITS_PATTERN.test(document)) return value;
  return fillMask(document, CPF_MASK);
}

export function maskCnpj(value: string) {
  const document = normalizeDocument(value);
  if (!PARTIAL_DOCUMENT_PATTERN.test(document)) return value;
  return fillMask(document, CNPJ_MASK);
}

export function maskDocument(value: string) {
  const document = normalizeDocument(value);
  const isCpf = DIGITS_PATTERN.test(document) && document.length <= CPF_LENGTH;
  if (isCpf) return maskCpf(value);
  return maskCnpj(value);
}

export function maskPhone(value: string) {
  const phone = normalizePhone(value);
  if (!DIGITS_PATTERN.test(phone)) return value;
  if (phone.charAt(AREA_CODE_LENGTH) === MOBILE_FIRST_DIGIT) {
    return fillMask(phone, MOBILE_MASK);
  }
  return fillMask(phone, LANDLINE_MASK);
}

export function maskCep(value: string) {
  const cep = normalizeCep(value);
  if (!DIGITS_PATTERN.test(cep)) return value;
  return fillMask(cep, CEP_MASK);
}
