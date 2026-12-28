import { formatCurrency } from "@/lib/format-br";

import {
  BR_AMOUNT_PATTERN,
  CENTS_PER_REAL,
  DELETE_FORWARD_PATTERN,
  DELETE_INPUT_PATTERN,
  DOT_DECIMAL_AMOUNT_PATTERN,
  LEADING_ZEROS_PATTERN,
  MAX_CURRENCY_DIGITS,
  NON_DIGIT_PATTERN,
  WHOLE_AMOUNT_INPUT_TYPES,
} from "./form-currency-field.constant";
import type {
  CurrencyValue,
  ICurrencyEdit,
  ICurrencyEditInput,
  IInputDetails,
} from "./form-currency-field.interface";

// ui-registry: form-currency-field v0.5.0
const toDigits = (text: string) => text.replace(NON_DIGIT_PATTERN, "");

const isTooLong = (digits: string) =>
  digits.replace(LEADING_ZEROS_PATTERN, "").length > MAX_CURRENCY_DIGITS;

const toAmount = (digits: string) => Number(digits) / CENTS_PER_REAL;

function findCaret(text: string, digitsAfter: number) {
  const digitsBefore = Math.max(toDigits(text).length - digitsAfter, 0);
  let found = 0;
  for (let index = 0; index < text.length; index++) {
    if (!toDigits(text.charAt(index))) continue;
    if (digitsBefore === 0) return index;
    found++;
    if (found === digitsBefore) return index + 1;
  }
  return text.length;
}

function toEdit(value: CurrencyValue, digitsAfter: number): ICurrencyEdit {
  const text = formatCurrency(value);
  if (digitsAfter === 0) return { value, text, caret: text.length };
  return { value, text, caret: findCaret(text, digitsAfter) };
}

// null: texto que não dá para ler sem adivinhar, como "1,234", "-5" ou duas células de planilha.
export function parseCurrency(text: string) {
  const match =
    BR_AMOUNT_PATTERN.exec(text) || DOT_DECIMAL_AMOUNT_PATTERN.exec(text);
  if (!match) return null;

  const [, reais = "", cents = ""] = match;
  const digits = `${toDigits(reais)}${cents.padEnd(2, "0")}`;
  if (isTooLong(digits)) return null;
  return toAmount(digits);
}

export function toCurrencyEdit({
  text,
  caret,
  data,
  inputType,
  isComposing,
  previousText,
  previousValue,
}: ICurrencyEditInput): ICurrencyEdit {
  const isWholeAmount =
    WHOLE_AMOUNT_INPUT_TYPES.includes(inputType) || data.length > 1;
  // Sugestão do teclado e arraste não passam pelo onPaste.
  if (isWholeAmount && !isComposing) {
    if (!text) return toEdit(null, 0);
    const amount = parseCurrency(data || text);
    if (amount === null) return toEdit(previousValue, 0);
    return toEdit(amount, 0);
  }

  let before = toDigits(text.slice(0, caret));
  let after = toDigits(text.slice(caret));
  const previousDigits = toDigits(previousText);
  const isDeletion = DELETE_INPUT_PATTERN.test(inputType);

  // Apagou só a pontuação: sem isto, a tecla não faria nada.
  if (isDeletion && !isComposing && before + after === previousDigits) {
    if (DELETE_FORWARD_PATTERN.test(inputType)) after = after.slice(1);
    else before = before.slice(0, -1);
  }

  const digits = before + after;
  // Valor da API acima do limite ainda precisa poder ser apagado.
  if (isTooLong(digits) && !isDeletion) {
    return toEdit(previousValue, after.length);
  }

  const amount = toAmount(digits);
  const isShorter = isComposing && digits.length < previousDigits.length;
  // Sem esta regra, apagar pararia em R$ 0,00 e o campo nunca voltaria a ficar vazio.
  if (!digits || (amount === 0 && (isDeletion || isShorter))) {
    return toEdit(null, 0);
  }
  return toEdit(amount, after.length);
}

// O valor já foi calculado durante a composição: falta o texto formatado e o cursor.
export function toComposedEdit(
  value: CurrencyValue,
  text: string,
  caret: number,
) {
  return toEdit(value, toDigits(text.slice(caret)).length);
}

// O preenchimento automático pode disparar um Event comum, sem estes campos.
export function readInputDetails(event: Event): IInputDetails {
  const details: IInputDetails = {
    data: "",
    inputType: "",
    isComposing: false,
  };
  if ("data" in event && typeof event.data === "string") {
    details.data = event.data;
  }
  if ("inputType" in event) details.inputType = String(event.inputType);
  if ("isComposing" in event) details.isComposing = event.isComposing === true;
  return details;
}

export function readCaret(input: HTMLInputElement) {
  if (input.selectionStart === null) return input.value.length;
  return input.selectionStart;
}

// Grava antes do React: ele não reescreve valor igual, e o cursor não vai para o fim.
export function writeInput(
  input: HTMLInputElement,
  { text, caret }: ICurrencyEdit,
) {
  if (input.value === text) return;
  input.value = text;
  if (input.matches(":focus")) input.setSelectionRange(caret, caret);
}
