import { createColumnHelper, type RowData } from "@tanstack/react-table";

import {
  MAX_SKELETON_ROWS,
  ROW_INTERACTIVE_SELECTOR,
} from "./data-table.constant";
import type {
  DataTableColumnHelper,
  DataTableFeatures,
  DataTableStatus,
  IDataTableSort,
  IDataTableStatusInput,
  RowMouseEvent,
} from "./data-table.interface";

// ui-registry: data-table v0.3.0
export const createDataTableColumnHelper = <
  TData extends RowData,
>(): DataTableColumnHelper<TData> =>
  createColumnHelper<DataTableFeatures, TData>();

// Falha nunca vira "nenhum registro", nem com data={data || []}. Linha que já está na tela fica.
export function getTableStatus({
  rowCount,
  isLoading,
  isError,
}: IDataTableStatusInput): DataTableStatus {
  if (rowCount) return "rows";
  if (isLoading) return "loading";
  if (isError) return "error";
  if (rowCount === undefined) return "loading";
  return "empty";
}

// Crescente, decrescente, sem ordem.
export function toNextSort(
  sort: IDataTableSort | null,
  columnId: string,
): IDataTableSort | null {
  if (sort?.id !== columnId) return { id: columnId, desc: false };
  if (!sort.desc) return { id: columnId, desc: true };
  return null;
}

export function toAriaSort(sort: IDataTableSort | null, columnId: string) {
  if (sort?.id !== columnId) return undefined;
  if (sort.desc) return "descending";
  return "ascending";
}

export function isRowClick({ target, currentTarget }: RowMouseEvent) {
  if (!(target instanceof Element)) return false;
  // Menu e dialog abertos pela linha ficam fora dela no DOM, mas o React entrega o clique deles aqui.
  if (!currentTarget.contains(target)) return false;
  // Arrastou para copiar um texto da linha.
  if (window.getSelection()?.type === "Range") return false;
  return !target.closest(ROW_INTERACTIVE_SELECTOR);
}

export const toSkeletonIds = (pageSize: number) =>
  Array.from(
    { length: Math.min(pageSize || MAX_SKELETON_ROWS, MAX_SKELETON_ROWS) },
    (_, position) => `skeleton-${position}`,
  );
