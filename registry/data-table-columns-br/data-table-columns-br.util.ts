import {
  constructSortFn,
  type RowData,
  type TableFeatures,
} from "@tanstack/react-table";

import { compareValues } from "@/components/data-table/data-table-sort.util";
import { isValidDate } from "@/lib/format-br";

import { INVALID_LABEL } from "./data-table-columns-br.constant";
import type {
  IBrColumn,
  IBrColumnInput,
  IBrColumnMeta,
} from "./data-table-columns-br.interface";

// ui-registry: data-table-columns-br v0.6.0
const isBlank = (value: unknown) =>
  value === null || value === undefined || value === "";

// String() lança com objeto cujo toString não é função, e a API pode mandar um: { "toString": 1 }.
export function toPlainText(value: unknown) {
  if (typeof value !== "object" || value instanceof Date) return String(value);
  return Object.prototype.toString.call(value);
}

export const toInvalidText = (value: unknown) =>
  `${INVALID_LABEL}: ${toPlainText(value)}`;

export function readNumber(value: unknown) {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  return value;
}

export function readText(value: unknown) {
  if (typeof value !== "string") return null;
  return value;
}

export function readDate(value: unknown) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
  if (typeof value === "string" && isValidDate(value)) return value;
  return null;
}

export function toTimestamp(value: string | Date) {
  if (value instanceof Date) return value.getTime();
  return Date.parse(value);
}

// O "|| 0" tira o sinal do zero que sobra de -0.001.
export const roundWith = (rounder: Intl.NumberFormat, value: number) =>
  Number(rounder.format(value)) || 0;

export function createBrColumn<TValue, TValid>({
  header,
  options,
  align,
  read,
  toCell,
  toCsv,
  toSortKey,
}: IBrColumnInput<TValid>): IBrColumn<TValue> {
  const convert = <TResult>(
    value: unknown,
    toResult: (valid: TValid) => TResult,
  ) => {
    if (isBlank(value)) return "";
    const valid = read(value);
    if (valid === null) return toInvalidText(value);
    return toResult(valid);
  };
  // Valor inválido fica junto dos vazios: comparar número com texto embaralharia a lista.
  // Vazio é "", e não null: a tabela não guarda null, e leria a linha de novo a cada comparação.
  const readSortKey = (value: unknown) => {
    if (isBlank(value)) return "";
    const valid = read(value);
    if (valid === null) return "";
    return toSortKey(valid);
  };

  const meta: IBrColumnMeta = {
    csv: (value: TValue) => convert(value, toCsv),
  };
  if (align) meta.align = align;
  if (options.pin) meta.pin = options.pin;

  const column: IBrColumn<TValue> = {
    header,
    cell: ({ getValue }) => convert(getValue(), toCell),
    // Com ela, a tabela lê a chave uma vez por linha.
    sortFn: constructSortFn<TableFeatures, RowData>({
      resolveDataValue: readSortKey,
      sort: compareValues,
    }),
    meta,
  };
  if (options.id) column.id = options.id;
  if (options.enableSorting !== undefined) {
    column.enableSorting = options.enableSorting;
  }
  return column;
}
