import type {
  RegisteredRouter,
  RouteById,
  RouteIds,
  SearchMiddleware,
} from "@tanstack/react-router";

// ui-registry: router-search v0.3.0
export type RouteSearchMiddleware = <TSearch extends object>(
  context: Parameters<SearchMiddleware<TSearch>>[0],
) => TSearch;

export type SearchRouteId = RouteIds<RegisteredRouter["routeTree"]>;

// Pelo id, e não pelo retorno de route.useSearch: o TypeScript inferiria any.
export type RouteSearch<TId extends SearchRouteId> = RouteById<
  RegisteredRouter["routeTree"],
  TId
>["types"]["fullSearchSchema"];

export interface ISearchNavigateOptions {
  to: ".";
  unsafeRelative: "path";
  replace: boolean;
  resetScroll: boolean;
  search: (current: Record<string, unknown>) => Record<string, unknown>;
}

// Serve o Route do arquivo da rota e o getRouteApi("/caminho").
export interface ISearchRoute<TId extends SearchRouteId> {
  id: TId;
  useSearch: () => unknown;
  useNavigate: () => (options: ISearchNavigateOptions) => Promise<void>;
}

export interface ISetSearchOptions {
  // Troca o registro atual do histórico. Para digitação.
  replace?: boolean;
}

export type SetSearch<TSearch> = (
  patch: Partial<TSearch>,
  options?: ISetSearchOptions,
) => Promise<void>;
