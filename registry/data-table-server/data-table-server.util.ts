import { FIRST_PAGE } from "@/components/pagination-bar/pagination-bar.constant";

import type { IServerTableState } from "./data-table-server.interface";

const toSearchText = (state: IServerTableState) =>
  JSON.stringify({ ...state, page: FIRST_PAGE });

// ui-registry: data-table-server v0.4.0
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
