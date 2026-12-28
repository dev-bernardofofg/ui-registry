import type { MutationCache, QueryClient } from "@tanstack/react-query";

// ui-registry: query-provider v0.5.0
export type QueryErrorSource = "query" | "mutation";

export interface IQueryHandlers {
  onError?: (error: unknown, source: QueryErrorSource) => void;
  mutationCallbacks?: MutationCache["config"];
}

export interface IQueryClientHolder {
  client: QueryClient;
  setHandlers: (handlers: IQueryHandlers) => void;
}
