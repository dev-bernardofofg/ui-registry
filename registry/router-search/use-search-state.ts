"use client";

// ui-registry: router-search v0.6.1
import { useCallback } from "react";

import type {
  ISearchRoute,
  RouteSearch,
  SearchRouteId,
} from "@/lib/router-search.interface";
import type { SetSearch } from "@/lib/url-state.interface";
import { isHistoryReplaced, mergeSearch } from "@/lib/url-state.util";

export function useSearchState<TId extends SearchRouteId>(
  route: ISearchRoute<TId>,
): [RouteSearch<TId>, SetSearch<RouteSearch<TId>>] {
  const search = route.useSearch() as RouteSearch<TId>;
  const navigate = route.useNavigate();

  const setSearch: SetSearch<RouteSearch<TId>> = useCallback(
    (patch, { replace = isHistoryReplaced(patch) } = {}) =>
      navigate({
        // Fica na rota filha aberta. Sem isto, o Router iria para o caminho da rota do filtro.
        to: ".",
        unsafeRelative: "path",
        replace,
        resetScroll: !replace,
        search: (current) => mergeSearch(current, patch),
      }),
    [navigate],
  );

  return [search, setSearch];
}
