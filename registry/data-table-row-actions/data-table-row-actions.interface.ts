import type { RowData } from "@tanstack/react-table";
import type { LucideIcon } from "lucide-react";

// ui-registry: data-table-row-actions v0.6.0
export interface IRowAction<TData extends RowData> {
  label: string;
  onSelect: (record: TData) => void;
  icon?: LucideIcon;
  destructive?: boolean;
  // Não faz sentido para a linha: some do menu.
  isHidden?: (record: TData) => boolean;
  // Faria sentido, mas agora não pode: aparece desabilitada, com o motivo.
  getDisabledReason?: (record: TData) => string | undefined;
}

export interface IActionsColumnOptions<TData extends RowData> {
  // Como o leitor de tela chama a linha: "pedido PED-1001".
  getRowLabel: (record: TData) => string;
  actions: IRowAction<TData>[];
}

export interface IRowActionsMenuProps<
  TData extends RowData,
> extends IActionsColumnOptions<TData> {
  record: TData;
}

export interface IRowActionItemProps<TData extends RowData> {
  action: IRowAction<TData>;
  record: TData;
  onChoose: (action: IRowAction<TData>) => void;
}
