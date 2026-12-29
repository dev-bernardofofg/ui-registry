import type {
  ColumnHelper,
  RowData,
  TableOptions,
} from "@tanstack/react-table";
import type { Dispatch, MouseEvent, SetStateAction } from "react";

import type { IPaginationValue } from "@/components/pagination-bar/pagination-bar.interface";

import type { DATA_TABLE_FEATURES } from "./data-table.constant";

// ui-registry: data-table v0.6.0
export type DataTableFeatures = typeof DATA_TABLE_FEATURES;
export type DataTableColumns<TData extends RowData> = TableOptions<
  DataTableFeatures,
  TData
>["columns"];
export type DataTableColumn<TData extends RowData> =
  DataTableColumns<TData>[number];
export type DataTableColumnHelper<TData extends RowData> = ColumnHelper<
  DataTableFeatures,
  TData
>;
export type DataTableStatus = "rows" | "loading" | "error" | "empty";
export type SelectedIdsSetter = Dispatch<SetStateAction<string[]>>;
export type RowMouseEvent = MouseEvent<HTMLTableRowElement>;

// O meta é um tipo só por tabela, sem o tipo de cada coluna: a função anota o próprio parâmetro.
export type DataTableCsvRule =
  false | ((value: never) => string | number | boolean | null | undefined);

export interface IDataTableColumnMeta {
  // Número, dinheiro e data: cabeçalho e célula à direita.
  align?: "end";
  // Fica na tela durante a rolagem lateral.
  pin?: "start" | "end";
  // Uso dos itens que criam coluna, como createSelectionColumn.
  columnOptions?: unknown;
  // O que a coluna leva ao arquivo, lido pelo toCsvColumns, do data-table-columns-br. false: fica fora.
  csv?: DataTableCsvRule;
}

export interface INodeEnvironment {
  NODE_ENV?: string;
}

export interface INodeProcess {
  env: INodeEnvironment;
}

export interface IDataTableSort {
  id: string;
  desc: boolean;
}

export interface IDataTableStatusInput {
  rowCount: number | undefined;
  isLoading: boolean;
  isError: boolean;
}

export interface IDataTableBaseProps<TData extends RowData> {
  columns: DataTableColumns<TData>;
  // Id do dado, nunca o índice.
  getRowId: (record: TData) => string;
  // Lido pelo leitor de tela.
  caption: string;
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => unknown;
  emptyText?: string;
  onRowClick?: (record: TData) => void;
  hiddenColumnIds?: string[];
  selectedIds?: string[];
  onSelectedIdsChange?: SelectedIdsSetter;
  isRowSelectable?: (record: TData) => boolean;
}

export interface IDataTableProps<
  TData extends RowData,
> extends IDataTableBaseProps<TData> {
  data: TData[] | undefined;
  // Sem ele, mostra todas as linhas.
  pageSize?: number;
  // Texto do filtro: quando muda, volta à página 1.
  pageResetKey?: string;
}

export interface IDataTableViewProps<
  TData extends RowData,
> extends IDataTableBaseProps<TData> {
  data: TData[] | undefined;
  sort: IDataTableSort | null;
  onSortChange: (sort: IDataTableSort | null) => void;
  pagination: IPaginationValue;
  // Dado já ordenado e paginado pela API.
  isServer?: boolean;
  // As linhas na tela são da busca anterior.
  isStale?: boolean;
}

export interface IDataTableSelection {
  selectedIds: string[];
  // Só as linhas da página atual que podem ser marcadas.
  selectablePageIds: string[];
  onSelectedIdsChange: SelectedIdsSetter;
}

export interface IRetryButtonProps {
  onRetry: () => unknown;
}

export interface IDataTableMessageProps {
  status: DataTableStatus;
  emptyText: string;
  onRetry: (() => unknown) | undefined;
}
