"use client";

// ui-registry: query-state v0.5.0
import { cn } from "cn";
import { CircleAlertIcon, WifiOffIcon } from "lucide-react";
import { useRef, useState } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Empty, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";

import {
  EMPTY_TITLE,
  LOAD_ERROR_TITLE,
  LOADING_LABEL,
  OFFLINE_MESSAGE,
  OFFLINE_TITLE,
  REFRESH_ERROR_MESSAGE,
  REFRESH_ERROR_TITLE,
  RETRY_LABEL,
  RETRYING_LABEL,
} from "./query-state.constant";
import type {
  IQueryErrorProps,
  IQueryFailure,
  IQueryStateProps,
} from "./query-state.interface";
import {
  isEmptyList,
  keepFocus,
  toDefaultErrorMessage,
} from "./query-state.util";

function QueryError({ title, message, isRetrying, onRetry }: IQueryErrorProps) {
  return (
    <Alert variant="destructive">
      <CircleAlertIcon aria-hidden />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>
        <p>{message}</p>
        {/* disabled tiraria o foco do botão. */}
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="mt-2 text-foreground aria-disabled:opacity-50"
          aria-disabled={isRetrying}
          onClick={onRetry}
        >
          {isRetrying && <Spinner role="presentation" aria-hidden />}
          {isRetrying ? RETRYING_LABEL : RETRY_LABEL}
        </Button>
      </AlertDescription>
    </Alert>
  );
}

function DefaultLoading() {
  return (
    <div className="flex flex-col gap-2">
      <Skeleton className="h-8 w-full" />
      <Skeleton className="h-8 w-full" />
      <Skeleton className="h-8 w-2/3" />
    </div>
  );
}

function DefaultEmpty() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>{EMPTY_TITLE}</EmptyTitle>
      </EmptyHeader>
    </Empty>
  );
}

export function QueryState<TData>({
  query,
  children,
  isEmpty = isEmptyList,
  // Valor padrão, e não "||": quem passa null quer a tela sem nada.
  empty = <DefaultEmpty />,
  loading = <DefaultLoading />,
  getErrorMessage = toDefaultErrorMessage,
  className,
}: IQueryStateProps<TData>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const {
    data,
    error,
    errorUpdatedAt,
    isPending,
    isFetching,
    isRefetchError,
    fetchStatus,
  } = query;
  const [lastFailure, setLastFailure] = useState<IQueryFailure>({
    error,
    errorUpdatedAt,
  });
  // Ao tentar de novo sem dado, a query apaga o erro e volta para "pending", mas guarda a hora dele.
  const isSameFailure = errorUpdatedAt === lastFailure.errorUpdatedAt;
  if (error !== null && (!isSameFailure || error !== lastFailure.error)) {
    setLastFailure({ error, errorUpdatedAt });
  }
  let shownError: unknown = error;
  if (error === null && isSameFailure) shownError = lastFailure.error;

  const hasData = data !== undefined;
  const isEmptyData = hasData && isEmpty(data);
  // O erro fica na tela até sair o resultado: trocar pelo skeleton tiraria o botão, e o foco com ele.
  const isRetrying = isPending && isFetching && shownError !== null;
  const hasLoadError = !hasData && (error !== null || isRetrying);
  const isLoading = isPending && isFetching && !isRetrying;
  const isOffline = isPending && fetchStatus === "paused";

  const handleRetry = async () => {
    if (isFetching) return;
    const origin = document.activeElement;
    const { isSuccess } = await query.refetch();
    if (isSuccess) keepFocus(containerRef.current, origin);
  };

  return (
    <div
      ref={containerRef}
      tabIndex={-1}
      className={cn("flex min-w-0 flex-col gap-4 outline-none", className)}
    >
      {isLoading && (
        <div role="status">
          <span className="sr-only">{LOADING_LABEL}</span>
          {loading}
        </div>
      )}
      {isOffline && (
        <Alert>
          <WifiOffIcon aria-hidden />
          <AlertTitle>{OFFLINE_TITLE}</AlertTitle>
          <AlertDescription>{OFFLINE_MESSAGE}</AlertDescription>
        </Alert>
      )}
      {hasLoadError && (
        <QueryError
          title={LOAD_ERROR_TITLE}
          message={getErrorMessage(shownError)}
          isRetrying={isFetching}
          onRetry={handleRetry}
        />
      )}
      {isRefetchError && (
        <QueryError
          title={REFRESH_ERROR_TITLE}
          message={REFRESH_ERROR_MESSAGE}
          isRetrying={isFetching}
          onRetry={handleRetry}
        />
      )}
      {hasData && !isEmptyData && children(data)}
      {isEmptyData && empty}
    </div>
  );
}
