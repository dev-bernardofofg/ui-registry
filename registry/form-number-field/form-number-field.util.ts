import {
  BR_NUMBER_PATTERN,
  DOT_DECIMAL_NUMBER_PATTERN,
  DOT_PATTERN,
  MAX_DIGITS,
  NON_DIGIT_PATTERN,
  PARTIAL_NUMBER_PATTERN,
  PERCENT_SIGN,
  WHOLE_TEXT_INPUT_TYPES,
} from "./form-number-field.constant";
import type {
  INumberDraft,
  INumberEditInput,
  INumberFormat,
  INumberStepInput,
  NumberInputMode,
  NumberValue,
} from "./form-number-field.interface";

// ui-registry: form-number-field v0.5.0
const toDigits = (text: string) => text.replace(NON_DIGIT_PATTERN, "");

// Sem ponto de milhar: ele mudaria o texto e o cursor a cada tecla.
export function formatNumber(value: NumberValue, decimals: number) {
  if (typeof value !== "number" || !Number.isFinite(value)) return "";
  const text = new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: decimals,
    useGrouping: false,
  }).format(value);
  // -0.4 sem casas decimais.
  if (text === "-0") return "0";
  return text;
}

function toNumber(sign: string, integer: string, fraction: string) {
  if (!integer && !fraction) return null;
  const amount = Number(`${integer || 0}.${fraction || 0}`);
  // -0 apareceria como "-0".
  if (sign && amount !== 0) return -amount;
  return amount;
}

// Só a unidade conhecida: em "2 mil" e "10k", o que vem depois muda o número.
function removeUnit(text: string, suffix = "") {
  const content = text.trim();
  const unit = [suffix.trim(), PERCENT_SIGN].find(
    (entry) => entry && content.toLowerCase().endsWith(entry.toLowerCase()),
  );
  if (!unit) return content;
  return content.slice(0, -unit.length).trim();
}

// null: texto que não dá para ler como número, ou que não cabe no campo.
export function parseNumber(
  text: string,
  { decimals, allowsNegative, suffix }: INumberFormat,
) {
  const content = removeUnit(text, suffix);
  const match =
    BR_NUMBER_PATTERN.exec(content) || DOT_DECIMAL_NUMBER_PATTERN.exec(content);
  if (!match) return null;

  const [, sign = "", integer = "", fraction = ""] = match;
  const digits = toDigits(integer);
  if (sign && !allowsNegative) return null;
  if (fraction.length > decimals) return null;
  if (digits.length + fraction.length > MAX_DIGITS) return null;
  return toNumber(sign, digits, fraction);
}

function isPartialNumber(
  text: string,
  { decimals, allowsNegative }: INumberFormat,
) {
  const match = PARTIAL_NUMBER_PATTERN.exec(text);
  if (!match) return false;
  const [, sign = "", integer = "", comma = "", fraction = ""] = match;
  if (sign && !allowsNegative) return false;
  if (comma && decimals === 0) return false;
  if (integer.length + fraction.length > MAX_DIGITS) return false;
  return fraction.length <= decimals;
}

// null: a edição não dá um número, e o campo continua como estava.
export function toNumberEdit({
  text,
  previousText,
  isWholeText,
  decimals,
  allowsNegative,
  suffix,
}: INumberEditInput): INumberDraft | null {
  if (!text) return { value: null, text };
  if (isWholeText) {
    const value = parseNumber(text, { decimals, allowsNegative, suffix });
    if (value === null) return null;
    return { value, text: formatNumber(value, decimals) };
  }

  const format: INumberFormat = {
    decimals,
    // Valor negativo da API ainda precisa poder ser apagado.
    allowsNegative: allowsNegative || previousText.startsWith("-"),
  };
  let nextText = text;
  // Teclado em inglês e teclado numérico só têm ponto.
  if (decimals > 0) nextText = text.replace(DOT_PATTERN, ",");
  if (!isPartialNumber(nextText, format)) return null;

  const [integer = "", fraction = ""] = nextText.replace("-", "").split(",");
  let sign = "";
  if (nextText.startsWith("-")) sign = "-";
  return { value: toNumber(sign, integer, fraction), text: nextText };
}

export function stepNumber({
  value,
  direction,
  decimals,
  min = 0,
  max = Number.MAX_SAFE_INTEGER,
}: INumberStepInput) {
  const next = Math.min(Math.max((value || 0) + direction, min), max);
  // 0.1 + 0.2 daria casas que ninguém digitou.
  const rounded = Number(next.toFixed(decimals));
  // Limite com mais casas que o campo: 99.9 viraria 100.
  const unit = 10 ** -decimals;
  if (rounded > max) return Number((rounded - unit).toFixed(decimals));
  if (rounded < min) return Number((rounded + unit).toFixed(decimals));
  return rounded;
}

// O teclado numérico do iPhone não tem vírgula, e nenhum dos dois tem sinal de menos.
export function toInputMode({
  decimals,
  allowsNegative,
}: INumberFormat): NumberInputMode {
  if (allowsNegative) return "text";
  if (decimals > 0) return "decimal";
  return "numeric";
}

// O preenchimento automático pode disparar um Event comum, sem inputType.
export function isWholeTextInput(event: Event) {
  let inputType = "";
  if ("inputType" in event) inputType = String(event.inputType);
  return WHOLE_TEXT_INPUT_TYPES.includes(inputType);
}

// Grava antes do React: ele não reescreve valor igual, e o cursor não vai para o fim.
export function writeInput(input: HTMLInputElement, text: string) {
  if (input.value === text) return;
  const { selectionStart, value } = input;
  let caret = text.length;
  if (selectionStart !== null) {
    caret = Math.max(selectionStart - (value.length - text.length), 0);
  }
  input.value = text;
  if (input.matches(":focus")) input.setSelectionRange(caret, caret);
}
