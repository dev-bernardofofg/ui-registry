import type {
  CellContext,
  DisplayColumnDef,
  RowData,
} from "@tanstack/react-table";

import type { DataTableFeatures } from "@/components/data-table/data-table.interface";

import type { IActionsColumnOptions } from "./data-table-row-actions.interface";
import { RowActionsMenu } from "./row-actions-menu";

// ui-registry: data-table-row-actions v0.6.0
function ActionsCell<TData extends RowData>({
  row,
  column,
}: CellContext<DataTableFeatures, TData, unknown>) {
  const options = column.columnDef.meta
    ?.columnOptions as IActionsColumnOptions<TData>;
  return <RowActionsMenu record={row.original} {...options} />;
}

// A célula é sempre a mesma função, e as ações vão no meta. Ação que abre dialog nasce dentro do componente:
// uma função nova por render remontaria o menu, e o botão que devia receber o foco sairia da tela.
export const createActionsColumn = <TData extends RowData>(
  options: IActionsColumnOptions<TData>,
): DisplayColumnDef<DataTableFeatures, TData> => ({
  id: "actions",
  header: () => <span className="sr-only">Ações</span>,
  cell: ActionsCell,
  enableHiding: false,
  meta: { align: "end", pin: "end", columnOptions: options, csv: false },
});
