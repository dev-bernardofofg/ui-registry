import type { RowData } from "@tanstack/react-table";

import type {
  DataTableColumn,
  DataTableColumns,
  DataTableCsvRule,
} from "@/components/data-table/data-table.interface";
import {
  checkColumnIds,
  readColumnId,
} from "@/components/data-table/data-table-column-id.util";
import type {
  CsvValue,
  ICsvColumn,
} from "@/lib/data-table-export-csv.interface";

import { UNNAMED_COLUMN } from "./data-table-columns-br.constant";
import type {
  CsvReader,
  ICsvColumnsOptions,
  ICsvSource,
} from "./data-table-columns-br.interface";
import { toInvalidText } from "./data-table-columns-br.util";

// ui-registry: data-table-columns-br v0.5.0
const createColumnError = (name: string, problem: string) =>
  new Error(`toCsvColumns: a coluna "${name}" ${problem}`);

// A regra declara o tipo da própria coluna, e a lista de colunas não o guarda.
const isCsvReader = (rule: DataTableCsvRule | undefined): rule is CsvReader =>
  typeof rule === "function";

// Como a tabela lê "customer.name", com null ou campo ausente no meio.
const readPath = (record: unknown, path: string) =>
  path
    .split(".")
    .reduce<unknown>((value, key) => Reflect.get(Object(value), key), record);

function toPlainCsvValue(value: unknown, name: string): CsvValue {
  if (value === null || value === undefined) return value;
  if (typeof value === "string" || typeof value === "boolean") return value;
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return toInvalidText(value);
    return value;
  }
  throw createColumnError(
    name,
    "devolveu um valor que não é texto, número nem booleano. Use uma coluna pronta, como dateColumn, ou ponha uma função em meta.csv.",
  );
}

function readColumn<TData extends RowData>(
  column: DataTableColumn<TData>,
): ICsvSource<TData> {
  const source: ICsvSource<TData> = { id: "", name: "", title: "", path: "" };
  if (typeof column.header === "string") source.title = column.header;
  if ("accessorKey" in column) source.path = String(column.accessorKey);
  if ("accessorFn" in column) source.accessorFn = column.accessorFn;
  source.id = readColumnId(column);
  source.name = source.title || source.id || UNNAMED_COLUMN;
  return source;
}

function checkHeader(header: unknown, name: string) {
  if (typeof header === "string") return;
  throw createColumnError(
    name,
    'precisa de "header" em texto. Para deixá-la fora do arquivo, meta: { csv: false }.',
  );
}

function checkSource<TData extends RowData>(
  { accessorFn, path, name }: ICsvSource<TData>,
  hasCellWithoutRule: boolean,
) {
  if (!accessorFn && !path) {
    throw createColumnError(
      name,
      "não tem campo. Use helper.accessor, ou meta: { csv: false } para deixá-la fora do arquivo.",
    );
  }
  if (accessorFn && accessorFn.length > 1) {
    throw createColumnError(
      name,
      "recebe um segundo parâmetro, que a tabela preenche com o índice da linha, e o arquivo não tem índice. Deixe só o primeiro, ou ponha meta: { csv: false }.",
    );
  }
  if (hasCellWithoutRule) {
    throw createColumnError(
      name,
      'tem "cell" e não diz o que vai no arquivo. Ponha em meta.csv uma função, como (value: string) => value, ou false.',
    );
  }
}

const readValue = <TData extends RowData>(
  { accessorFn, path }: ICsvSource<TData>,
  record: TData,
): unknown => {
  if (!accessorFn) return readPath(record, path);
  // NaN no lugar do índice: quem o lê por outro caminho vê o erro no arquivo, e não uma posição falsa.
  return accessorFn(record, Number.NaN);
};

const toLeafColumns = <TData extends RowData>(
  columns: DataTableColumns<TData>,
  hiddenColumnIds: string[],
  prefix = "",
): ICsvColumn<TData>[] =>
  columns.flatMap((column) => {
    const { csv } = column.meta || {};
    if (csv === false) return [];
    const source = readColumn<TData>(column);
    const { id, name, title } = source;

    if ("columns" in column && column.columns) {
      if (column.header !== undefined) checkHeader(column.header, name);
      let groupPrefix = prefix;
      if (title) groupPrefix = `${prefix}${title} - `;
      return toLeafColumns<TData>(
        [...column.columns],
        hiddenColumnIds,
        groupPrefix,
      );
    }

    if (hiddenColumnIds.includes(id)) return [];
    checkHeader(column.header, name);
    checkSource(source, Boolean(column.cell) && !isCsvReader(csv));
    return {
      header: `${prefix}${title}`,
      getValue: (record) => {
        const value = readValue(source, record);
        if (isCsvReader(csv)) return csv(value);
        return toPlainCsvValue(value, name);
      },
    };
  });

export const toCsvColumns = <TData extends RowData>(
  columns: DataTableColumns<TData>,
  { hiddenColumnIds = [] }: ICsvColumnsOptions = {},
) => {
  checkColumnIds(columns, "toCsvColumns");
  return toLeafColumns(columns, hiddenColumnIds);
};
