"use client";

// ui-registry: query-polling v0.6.1
import {
  focusManager,
  hashKey,
  type QueryKey,
  useQuery,
} from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";

import { MAX_CONSECUTIVE_ERRORS } from "./use-polling.constant";
import type {
  IPollingResult,
  IPollingRun,
  IUsePollingOptions,
  PollingStatus,
} from "./use-polling.interface";

export function usePolling<TData, TQueryKey extends QueryKey>({
  queryKey,
  queryFn,
  isDone,
  interval,
  timeout,
  enabled = true,
}: IUsePollingOptions<TData, TQueryKey>): IPollingResult<TData> {
  const key = hashKey(queryKey);
  // Outra chave ou outra tentativa é outra contagem, também ao voltar para uma chave que já esgotou o tempo.
  const [run, setRun] = useState<IPollingRun>({ key, attempt: 0 });
  const [expiredAttempt, setExpiredAttempt] = useState<number | null>(null);
  if (run.key !== key) setRun({ key, attempt: run.attempt + 1 });
  const { attempt } = run;
  const hasExpired = run.key === key && expiredAttempt === attempt;
  const isFinal = (value: TData | undefined) =>
    value !== undefined && isDone(value);

  const { data, error, isError, isFetching, refetch } = useQuery({
    queryKey,
    queryFn,
    enabled: ({ state }) => enabled && !hasExpired && !isFinal(state.data),
    // Falhas seguidas são tentativas da mesma busca: a biblioteca conta, e um sucesso zera.
    retry: MAX_CONSECUTIVE_ERRORS - 1,
    retryDelay: interval,
    refetchInterval: ({ state }) => state.status !== "error" && interval,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: ({ state }) => state.status !== "error" && "always",
    refetchOnReconnect: ({ state }) => state.status !== "error" && "always",
  });

  let status: PollingStatus = "polling";
  if (isFinal(data)) status = "done";
  else if (!enabled) status = "idle";
  // Com dado anterior, a biblioteca só troca o status quando uma nova tentativa dá certo.
  else if (isError && !isFetching) status = "error";
  else if (hasExpired) status = "timeout";
  const isPolling = status === "polling";

  useEffect(() => {
    if (!isPolling) return;
    let unsubscribe = () => {};
    const timer = setTimeout(() => {
      if (focusManager.isFocused()) {
        setExpiredAttempt(attempt);
        return;
      }
      // Quem saiu para pagar em outro app volta depois do prazo: confere mais uma vez antes de desistir.
      unsubscribe = focusManager.subscribe(async (isFocused) => {
        if (!isFocused) return;
        unsubscribe();
        await refetch({ cancelRefetch: false });
        setExpiredAttempt(attempt);
      });
    }, timeout);
    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, [isPolling, attempt, timeout, refetch]);

  const restart = useCallback(() => {
    // Sem o id, a consulta sairia com um endereço que não existe.
    if (!enabled) return;
    setRun((current) => ({ ...current, attempt: current.attempt + 1 }));
    void refetch({ cancelRefetch: false });
  }, [enabled, refetch]);

  return { data, error, status, isFetching, restart };
}
