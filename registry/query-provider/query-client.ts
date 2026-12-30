import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";

import type {
  IQueryClientHolder,
  IQueryHandlers,
} from "./query-client.interface";
import { shouldRetryRequest } from "./query-client.util";

// ui-registry: query-provider v0.6.1
let browserHolder: IQueryClientHolder | undefined;

function createHolder(): IQueryClientHolder {
  // O cliente vive mais do que o componente: as funções mudam, e ele não.
  let handlers: IQueryHandlers = {};

  const client = new QueryClient({
    queryCache: new QueryCache({
      onError: (error) => handlers.onError?.(error, "query"),
    }),
    // onError em defaultOptions sumiria quando a mutation tivesse o dela.
    mutationCache: new MutationCache({
      onMutate: (...args) => handlers.mutationCallbacks?.onMutate?.(...args),
      onSuccess: (...args) => handlers.mutationCallbacks?.onSuccess?.(...args),
      onSettled: (...args) => handlers.mutationCallbacks?.onSettled?.(...args),
      onError: (error, ...args) => {
        handlers.onError?.(error, "mutation");
        return handlers.mutationCallbacks?.onError?.(error, ...args);
      },
    }),
    defaultOptions: { queries: { retry: shouldRetryRequest } },
  });

  return {
    client,
    setHandlers: (nextHandlers) => {
      handlers = nextHandlers;
    },
  };
}

export function getQueryClientHolder() {
  // No servidor, um cliente compartilhado mostraria o dado de uma pessoa para outra.
  if (typeof window === "undefined") return createHolder();
  // Fora do componente: se ele suspende antes de montar, o React descarta o estado dele.
  if (!browserHolder) browserHolder = createHolder();
  return browserHolder;
}

export const getQueryClient = () => getQueryClientHolder().client;
