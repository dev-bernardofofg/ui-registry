import type { RowData } from "@tanstack/react-table";

import type {
  IDataTableBaseProps,
  IDataTableSort,
} from "@/components/data-table/data-table.interface";
import type { IPaginationValue } from "@/components/pagination-bar/pagination-bar.interface";

// ui-registry: data-table-server v0.3.0
// O que vai para a API e para a URL. Some os filtros da tela: interface IOrderListState extends IServerTableState.
export interface IServerTableState extends IPaginationValue {
  sort: IDataTableSort | null;
}

export interface IKnownTotal {
  // Busca e filtro a que o total pertence.
  filterText: string;
  total: number | undefined;
}

export interface IDataTableServerProps<
  TData extends RowData,
  TState extends IServerTableState,
> extends IDataTableBaseProps<TData> {
  // Só as linhas da página pedida.
  rows: TData[] | undefined;
  // Total de registros da busca, em todas as páginas.
  rowCount: number | undefined;
  state: TState;
  onStateChange: (state: TState) => void;
  // query.isPlaceholderData: as linhas na tela são da busca anterior.
  isPlaceholderData?: boolean;
}
