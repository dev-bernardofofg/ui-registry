import type { Row, RowData, TableFeatures } from "@tanstack/react-table";

import { TEXT_COLLATOR } from "./data-table-sort.constant";

// ui-registry: data-table v0.5.0
const isAmount = (value: unknown): value is number | bigint | boolean =>
  ["number", "bigint", "boolean"].includes(typeof value);

// NaN e data inválida contam como vazio: comparar com NaN embaralharia a lista.
function toSortable(value: unknown) {
  let sortable = value;
  if (value instanceof Date) sortable = value.getTime();
  if (sortable === undefined || sortable === "" || Number.isNaN(sortable)) {
    return null;
  }
  return sortable;
}

// Crescente: vazio primeiro, número e data por valor, texto na ordem do português.
export function compareValues(valueA: unknown, valueB: unknown) {
  const a = toSortable(valueA);
  const b = toSortable(valueB);
  if (a === null || b === null) return Number(a !== null) - Number(b !== null);
  if (isAmount(a) && isAmount(b)) return Number(a > b) - Number(a < b);
  return TEXT_COLLATOR.compare(String(a), String(b));
}

export const compareRows = <
  TFeatures extends TableFeatures,
  TData extends RowData,
>(
  rowA: Row<TFeatures, TData>,
  rowB: Row<TFeatures, TData>,
  columnId: string,
) => compareValues(rowA.getValue(columnId), rowB.getValue(columnId));
