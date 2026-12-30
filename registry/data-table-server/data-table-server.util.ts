import { FIRST_PAGE } from "@/components/pagination-bar/pagination-bar.constant";

import type {
  IServerTableState,
  ITableSearch,
} from "./data-table-server.interface";

const toSearchText = (state: IServerTableState) =>
  JSON.stringify({ ...state, page: FIRST_PAGE });

// ui-registry: data-table-server v0.6.1
// Só busca e filtro: página, tamanho e ordem não mudam quantos registros há.
export const toFilterText = <TState extends IServerTableState>(state: TState) =>
  JSON.stringify({ ...state, page: FIRST_PAGE, pageSize: 0, sort: null });

// Mudou filtro, busca, ordem ou tamanho: volta à página 1. O mesmo valor de novo não mexe na página.
export function patchTableState<TState extends IServerTableState>(
  state: TState,
  patch: Partial<TState> | Partial<IServerTableState>,
): TState {
  const next = { ...state, ...patch };
  if (toSearchText(next) !== toSearchText(state)) next.page = FIRST_PAGE;
  return next;
}

// Os campos da URL viram o estado da tabela. Busca e filtro vão junto: é por eles que a tabela sabe de
// qual lista é o total.
export function toTableState<TSearch extends ITableSearch>({
  sortBy,
  isDesc,
  ...rest
}: TSearch) {
  let sort: IServerTableState["sort"] = null;
  if (sortBy) sort = { id: sortBy, desc: isDesc };
  return { ...rest, sort };
}

// Só o que a tabela muda: busca e filtro na URL podem ser mais novos do que os da tela.
export const toTableSearch = ({
  page,
  pageSize,
  sort,
}: IServerTableState): ITableSearch => ({
  page,
  pageSize,
  sortBy: sort?.id || "",
  isDesc: Boolean(sort?.desc),
});

// A primeira página que falta volta uma. A segunda seguida vai para a 1: link com a página 99 não pode
// pedir noventa páginas.
export function toExistingPage(page: number, lastMissing: number | undefined) {
  if (lastMissing === page + 1) return FIRST_PAGE;
  return page - 1;
}
