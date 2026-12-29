import type { RowData } from "@tanstack/react-table";

import type {
  DataTableColumn,
  DataTableColumns,
  INodeProcess,
} from "./data-table.interface";

// ui-registry: data-table v0.5.0
// Só o tipo: o projeto pode não ter @types/node. Quem troca process.env.NODE_ENV pelo texto é o bundler.
declare const process: INodeProcess;

// O mesmo id que a TanStack Table dá à coluna.
export function readColumnId<TData extends RowData>(
  column: DataTableColumn<TData>,
) {
  if (column.id) return column.id;
  if ("accessorKey" in column && column.accessorKey !== undefined) {
    return String(column.accessorKey).replace(/\./g, "_");
  }
  if (typeof column.header === "string") return column.header;
  return "";
}

const toFlatColumns = <TData extends RowData>(
  columns: DataTableColumns<TData>,
): DataTableColumn<TData>[] =>
  columns.flatMap((column) => {
    if (!("columns" in column) || !column.columns) return [column];
    return [column, ...toFlatColumns<TData>([...column.columns])];
  });

// A tabela procura a coluna pelo id e fica com a última, grupo incluído: a outra mostraria o valor dela.
export function checkColumnIds<TData extends RowData>(
  columns: DataTableColumns<TData>,
  source: string,
) {
  const flatColumns = toFlatColumns(columns);
  const lastById = new Map(
    flatColumns.map((column) => [readColumnId(column), column]),
  );
  for (const column of flatColumns) {
    const id = readColumnId(column);
    // Dois grupos de mesmo nome não têm valor para trocar.
    const isGroup = "columns" in column;
    if (!id || isGroup || lastById.get(id) === column) continue;
    throw new Error(
      `${source}: o id "${id}" está em mais de uma coluna, e a tela mostraria em uma o valor da outra. Passe um id diferente em cada uma, como { id: "outroNome" }. Sem id, ele é o texto do cabeçalho, mesmo em grupos diferentes.`,
    );
  }
}

// Só em desenvolvimento: tela publicada que já tem id repetido não pode passar a cair.
export function checkColumnIdsInDevelopment<TData extends RowData>(
  columns: DataTableColumns<TData>,
) {
  if (process.env.NODE_ENV === "development") {
    checkColumnIds(columns, "DataTable");
  }
}
