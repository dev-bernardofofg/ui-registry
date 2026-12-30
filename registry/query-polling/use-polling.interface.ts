import type { QueryKey, UseQueryOptions } from "@tanstack/react-query";

// ui-registry: query-polling v0.6.1
export type PollingStatus = "idle" | "polling" | "done" | "error" | "timeout";

export interface IUsePollingOptions<
  TData,
  TQueryKey extends QueryKey,
> extends Pick<
  UseQueryOptions<TData, Error, TData, TQueryKey>,
  "queryKey" | "queryFn"
> {
  // Todo estado final, e não só o de sucesso.
  isDone: (data: TData) => boolean;
  // Em milissegundos.
  interval: number;
  timeout: number;
  enabled?: boolean;
}

export interface IPollingRun {
  key: string;
  attempt: number;
}

export interface IPollingResult<TData> {
  data: TData | undefined;
  error: Error | null;
  status: PollingStatus;
  isFetching: boolean;
  restart: () => void;
}
