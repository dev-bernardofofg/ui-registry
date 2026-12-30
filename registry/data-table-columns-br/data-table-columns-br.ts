import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatDocument,
  formatNumber,
  formatPhone,
  normalizeDocument,
  normalizePhone,
} from "@/lib/format-br";

import {
  CENTS_PER_REAL,
  CURRENCY_ROUNDER,
  NUMBER_ROUNDER,
  TIME_ZONE_PROBE,
} from "./data-table-columns-br.constant";
import type {
  CurrencyFieldValue,
  DateFieldValue,
  IBrColumn,
  IBrColumnOptions,
  ICurrencyColumnOptions,
  IDateColumnOptions,
  NumberFieldValue,
  TextFieldValue,
} from "./data-table-columns-br.interface";
import {
  createBrColumn,
  readDate,
  readNumber,
  readText,
  roundWith,
  toTimestamp,
} from "./data-table-columns-br.util";

// ui-registry: data-table-columns-br v0.6.1
export function currencyColumn(
  header: string,
  options: ICurrencyColumnOptions,
): IBrColumn<CurrencyFieldValue> {
  const toReais = (value: number) => {
    if (options.unit === "cents") return value / CENTS_PER_REAL;
    return value;
  };
  return createBrColumn({
    header,
    options,
    align: "end",
    read: readNumber,
    toCell: (value) => formatCurrency(toReais(value)),
    toCsv: (value) => roundWith(CURRENCY_ROUNDER, toReais(value)),
    toSortKey: (value) => value,
  });
}

export const numberColumn = (
  header: string,
  options: IBrColumnOptions = {},
): IBrColumn<NumberFieldValue> =>
  createBrColumn({
    header,
    options,
    align: "end",
    read: readNumber,
    toCell: formatNumber,
    toCsv: (value) => roundWith(NUMBER_ROUNDER, value),
    toSortKey: (value) => value,
  });

function createDateColumn(
  header: string,
  options: IDateColumnOptions,
  format: typeof formatDate,
): IBrColumn<DateFieldValue> {
  const toText = (value: string | Date) => format(value, options.timeZone);
  toText(TIME_ZONE_PROBE);
  return createBrColumn({
    header,
    options,
    align: "end",
    read: readDate,
    toCell: toText,
    toCsv: toText,
    toSortKey: toTimestamp,
  });
}

export const dateColumn = (header: string, options: IDateColumnOptions = {}) =>
  createDateColumn(header, options, formatDate);

export const dateTimeColumn = (
  header: string,
  options: IDateColumnOptions = {},
) => createDateColumn(header, options, formatDateTime);

export const documentColumn = (
  header: string,
  options: IBrColumnOptions = {},
): IBrColumn<TextFieldValue> =>
  createBrColumn({
    header,
    options,
    read: readText,
    toCell: formatDocument,
    toCsv: formatDocument,
    toSortKey: normalizeDocument,
  });

export const phoneColumn = (
  header: string,
  options: IBrColumnOptions = {},
): IBrColumn<TextFieldValue> =>
  createBrColumn({
    header,
    options,
    read: readText,
    toCell: formatPhone,
    toCsv: formatPhone,
    toSortKey: normalizePhone,
  });
