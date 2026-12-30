"use client";

// ui-registry: data-table-selection v0.6.1
import type {
  CellContext,
  DisplayColumnDef,
  RowData,
} from "@tanstack/react-table";
import { useContext } from "react";

import type { DataTableFeatures } from "@/components/data-table/data-table.interface";
import { DataTableSelectionContext } from "@/components/data-table/data-table-selection.context";
import { Checkbox } from "@/components/ui/checkbox";

import {
  CHECKBOX_CLASS,
  MISSING_SELECTION_MESSAGE,
} from "./data-table-selection.constant";
import type { ISelectionColumnOptions } from "./data-table-selection.interface";
import {
  getPageCheckState,
  toggleIds,
  toPageLabel,
} from "./data-table-selection.util";

// Por contexto, e não por row.getIsSelected() ou table.Subscribe: a linha e o cabeçalho são sempre a mesma
// referência, o Compiler os congelaria, e a chegada de uma página nova não avisa quem assina o estado.
function useTableSelection() {
  const selection = useContext(DataTableSelectionContext);
  if (!selection) throw new Error(MISSING_SELECTION_MESSAGE);
  return selection;
}

function SelectionHeader() {
  const { selectedIds, selectablePageIds, onSelectedIdsChange } =
    useTableSelection();
  const label = toPageLabel(selectablePageIds.length);

  return (
    <Checkbox
      className={CHECKBOX_CLASS}
      aria-label={label}
      title={label}
      disabled={selectablePageIds.length === 0}
      checked={getPageCheckState(selectedIds, selectablePageIds)}
      onCheckedChange={(checked) =>
        onSelectedIdsChange((ids) =>
          toggleIds(ids, selectablePageIds, checked === true),
        )
      }
    />
  );
}

function SelectionCell<TData extends RowData>({
  row,
  column,
}: CellContext<DataTableFeatures, TData, unknown>) {
  const { selectedIds, selectablePageIds, onSelectedIdsChange } =
    useTableSelection();
  const { getRowLabel } = column.columnDef.meta
    ?.columnOptions as ISelectionColumnOptions<TData>;
  const { id, original } = row;
  const isSelected = selectedIds.includes(id);
  // Marcada e depois sem permissão: ainda dá para desmarcar.
  const isBlocked = !isSelected && !selectablePageIds.includes(id);
  const label = getRowLabel(original);

  return (
    // aria-disabled, e não disabled: ao desmarcar a que perdeu a permissão, o foco cairia no body.
    <Checkbox
      className={CHECKBOX_CLASS}
      aria-label={isBlocked ? `${label}: não pode marcar` : `Marcar ${label}`}
      aria-disabled={isBlocked}
      checked={isSelected}
      onCheckedChange={(checked) => {
        if (isBlocked) return;
        onSelectedIdsChange((ids) => toggleIds(ids, [id], checked === true));
      }}
    />
  );
}

// A célula é sempre a mesma função, e a opção vai no meta: coluna criada a cada render não remonta a caixa.
export const createSelectionColumn = <TData extends RowData>(
  options: ISelectionColumnOptions<TData>,
): DisplayColumnDef<DataTableFeatures, TData> => ({
  id: "selection",
  header: SelectionHeader,
  cell: SelectionCell,
  enableHiding: false,
  meta: { columnOptions: options, csv: false },
});
