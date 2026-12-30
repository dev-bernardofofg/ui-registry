import type {
  AccessorFn,
  CreatedSortFn,
  RowData,
  TableFeatures,
} from "@tanstack/react-table";
import type { ReactNode } from "react";

import type {
  DataTableCsvRule,
  IDataTableColumnMeta,
} from "@/components/data-table/data-table.interface";
import type { CsvValue } from "@/lib/data-table-export-csv.interface";

// ui-registry: data-table-columns-br v0.6.1
export type CurrencyFieldValue = number | null | undefined;
export type NumberFieldValue = number | null | undefined;
export type TextFieldValue = string | null | undefined;
export type DateFieldValue = string | Date | null | undefined;
export type CsvReader = (value: unknown) => CsvValue;

// Sem meta e sem cell: trocados por cima, a tela e o arquivo deixariam de bater.
export interface IBrColumnOptions {
  id?: string;
  pin?: "start" | "end";
  enableSorting?: boolean;
}

export interface ICurrencyColumnOptions extends IBrColumnOptions {
  // O que a API manda. Trocar um pelo outro erra o valor em 100 vezes.
  unit: "reais" | "cents";
}

export interface IDateColumnOptions extends IBrColumnOptions {
  timeZone?: string;
}

export interface IBrCellContext<TValue> {
  getValue: () => TValue;
}

export interface IBrColumnMeta extends Pick<
  IDataTableColumnMeta,
  "align" | "pin"
> {
  csv: DataTableCsvRule;
}

// Tipo próprio, e não o ColumnDef da biblioteca: com ele, o tsc recusa até o campo certo.
export interface IBrColumn<TValue> {
  id?: string;
  header: string;
  enableSorting?: boolean;
  cell: (context: IBrCellContext<TValue>) => ReactNode;
  sortFn: CreatedSortFn<TableFeatures, RowData>;
  meta: IBrColumnMeta;
}

export interface IBrColumnInput<TValid> {
  header: string;
  options: IBrColumnOptions;
  align?: "end";
  // null: valor que não é do tipo da coluna.
  read: (value: unknown) => TValid | null;
  toCell: (value: TValid) => ReactNode;
  toCsv: (value: TValid) => string | number;
  toSortKey: (value: TValid) => string | number;
}

export interface ICsvColumnsOptions {
  hiddenColumnIds?: string[];
}

export interface ICsvSource<TData extends RowData> {
  id: string;
  // Para a mensagem de erro.
  name: string;
  title: string;
  path: string;
  accessorFn?: AccessorFn<TData>;
}
