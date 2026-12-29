import type { IPaginationValue } from "@/components/pagination-bar/pagination-bar.interface";

import type { IDataTableSort } from "./data-table.interface";

// ui-registry: data-table v0.6.0
// O único lugar em que a página muda de base: 1 na tela, na URL e na API, 0 na TanStack Table.
export const toTablePagination = ({ page, pageSize }: IPaginationValue) => ({
  pageIndex: page - 1,
  pageSize,
});

export const toTableSorting = (sort: IDataTableSort | null) => {
  if (!sort) return [];
  return [sort];
};

export const toColumnVisibility = (hiddenColumnIds: string[]) =>
  Object.fromEntries(hiddenColumnIds.map((id) => [id, false]));
