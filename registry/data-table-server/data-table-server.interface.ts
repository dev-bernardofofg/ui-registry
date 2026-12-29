import type { RowData } from "@tanstack/react-table";

import type {
  IDataTableBaseProps,
  IDataTableSort,
} from "@/components/data-table/data-table.interface";
import type {
  IPaginationChangeOptions,
  IPaginationValue,
} from "@/components/pagination-bar/pagination-bar.interface";

// ui-registry: data-table-server v0.6.0
// O que vai para a API e para a URL. Some os filtros da tela: interface IOrderListState extends IServerTableState.
export interface IServerTableState extends IPaginationValue {
  sort: IDataTableSort | null;
}

// O mesmo estado na URL, que não guarda objeto: a ordem ocupa dois campos.
export interface ITableSearch extends IPaginationValue {
  // "" é sem ordem.
  sortBy: string;
  isDesc: boolean;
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
  // options.replace: troque o registro do histórico, em vez de criar outro.
  onStateChange: (state: TState, options: IPaginationChangeOptions) => void;
  // query.isPlaceholderData: as linhas na tela são da busca anterior.
  isPlaceholderData?: boolean;
  // A API respondeu 404 à página pedida: volta uma página, em vez de mostrar erro.
  isPageNotFound?: boolean;
}

export interface IMissingPageInput {
  page: number;
  isPageNotFound: boolean;
  hasLoaded: boolean;
  onChange: (
    patch: Partial<IServerTableState>,
    options: IPaginationChangeOptions,
  ) => void;
}
