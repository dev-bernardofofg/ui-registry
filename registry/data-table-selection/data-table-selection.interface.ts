import type { RowData } from "@tanstack/react-table";
import type { LucideIcon } from "lucide-react";

import type { SelectedIdsSetter } from "@/components/data-table/data-table.interface";

// ui-registry: data-table-selection v0.4.0
export interface ISelectionColumnOptions<TData extends RowData> {
  // Como o leitor de tela chama a linha: "pedido PED-1001".
  getRowLabel: (record: TData) => string;
}

export interface IBulkFailure {
  // Continuam marcadas.
  failedIds: string[];
}

// false: a pessoa desistiu na confirmação. Rejeitar a promessa: falhou.
export type BulkActionResult = boolean | IBulkFailure | null | void;

export interface IBulkAction {
  label: string;
  run: (ids: string[]) => Promise<BulkActionResult>;
  icon?: LucideIcon;
  destructive?: boolean;
}

export interface IBulkOutcome {
  doneIds: string[];
  text: string;
}

export interface IBulkActionsProps {
  selectedIds: string[];
  onSelectedIdsChange: SelectedIdsSetter;
  actions: IBulkAction[];
}
