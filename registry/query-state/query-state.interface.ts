import type { UseQueryResult } from "@tanstack/react-query";
import type { ReactNode } from "react";

// ui-registry: query-state v0.6.0
// Serve para useQuery e useInfiniteQuery.
export type QueryStateSource<TData> = Pick<
  UseQueryResult<TData, unknown>,
  | "data"
  | "error"
  | "errorUpdatedAt"
  | "fetchStatus"
  | "isFetching"
  | "isPending"
  | "isRefetchError"
  | "refetch"
>;

export interface IQueryStateProps<TData> {
  query: QueryStateSource<TData>;
  children: (data: TData) => ReactNode;
  isEmpty?: (data: TData) => boolean;
  empty?: ReactNode;
  loading?: ReactNode;
  getErrorMessage?: (error: unknown) => string;
  className?: string;
}

export interface IQueryFailure {
  error: unknown;
  // Diz de qual falha é o erro: outra chave tem outra hora.
  errorUpdatedAt: number;
}

export interface IQueryErrorProps {
  title: string;
  message: string;
  isRetrying: boolean;
  onRetry: () => void;
}
