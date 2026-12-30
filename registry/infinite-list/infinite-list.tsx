"use client";

// ui-registry: infinite-list v0.6.1
import { cn } from "cn";
import { CircleAlertIcon } from "lucide-react";
import { type MouseEvent, useEffect, useRef } from "react";

import { QueryState } from "@/components/query/query-state";
import {
  keepFocus,
  toDefaultErrorMessage,
} from "@/components/query/query-state.util";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

import {
  END_LABEL,
  LOAD_MORE_LABEL,
  LOADING_MORE_LABEL,
  PAGE_ERROR_TITLE,
  PAUSED_LABEL,
  RETRY_LABEL,
  SENTINEL_MARGIN,
} from "./infinite-list.constant";
import type {
  IInfiniteListProps,
  ISentinelProps,
} from "./infinite-list.interface";
import { toUniqueItems } from "./infinite-list.util";

function Sentinel({ onReach }: ISentinelProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const onReachRef = useRef(onReach);

  useEffect(() => {
    onReachRef.current = onReach;
  }, [onReach]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    // Começa como à vista: o observador avisa ao nascer, sem ninguém ter rolado, e esse aviso não conta.
    let isInView = true;
    const observer = new IntersectionObserver(
      (entries) => {
        const isInside = entries[entries.length - 1]?.isIntersecting === true;
        if (isInside && !isInView) onReachRef.current();
        isInView = isInside;
      },
      { rootMargin: SENTINEL_MARGIN },
    );
    observer.observe(sentinel);

    // Com página pequena, o fim continua à vista, e o observador não avisa outra vez.
    // Observar de novo pede um aviso com a posição de agora.
    const handleScroll = ({ target }: Event) => {
      if (!isInView) return;
      if (!(target instanceof Node) || !target.contains(sentinel)) return;
      isInView = false;
      observer.unobserve(sentinel);
      observer.observe(sentinel);
    };
    // O evento de rolagem não sobe: na captura, chega de qualquer contêiner.
    const options = { capture: true, passive: true };
    document.addEventListener("scroll", handleScroll, options);
    return () => {
      observer.disconnect();
      document.removeEventListener("scroll", handleScroll, options);
    };
  }, []);

  return <div ref={sentinelRef} aria-hidden className="h-px" />;
}

export function InfiniteList<TItem>({
  query,
  getKey,
  renderItem,
  empty,
  loading,
  getErrorMessage = toDefaultErrorMessage,
  className,
}: IInfiniteListProps<TItem>) {
  const statusRef = useRef<HTMLParagraphElement>(null);
  // Rolagem e clique podem chegar antes de o React atualizar isFetchingNextPage.
  const isRequestingRef = useRef(false);
  const isWaitingRef = useRef(false);
  const { hasNextPage, isFetching, isFetchingNextPage, isFetchNextPageError } =
    query;
  const isPaused = query.fetchStatus === "paused";

  const loadNextPage = async () => {
    if (isRequestingRef.current || isFetchingNextPage) return undefined;
    isRequestingRef.current = true;
    const result = await query.fetchNextPage();
    isRequestingRef.current = false;
    return result;
  };

  const handleReach = () => {
    if (!hasNextPage || isFetchNextPageError) return;
    // Pedir a página agora cancelaria a atualização em andamento: espera ela acabar.
    if (isFetching) isWaitingRef.current = !isFetchingNextPage;
    else void loadNextPage();
  };

  useEffect(() => {
    if (isFetching || !isWaitingRef.current) return;
    isWaitingRef.current = false;
    if (hasNextPage) void loadNextPage();
  });

  const handleClick = async (event: MouseEvent<HTMLButtonElement>) => {
    const button = event.currentTarget;
    const result = await loadNextPage();
    // Na última página o botão some.
    if (result && !result.hasNextPage) keepFocus(statusRef.current, button);
  };

  let status = "";
  if (isPaused) status = PAUSED_LABEL;
  else if (isFetchingNextPage) status = LOADING_MORE_LABEL;
  else if (!hasNextPage) status = END_LABEL;

  let buttonLabel = LOAD_MORE_LABEL;
  if (isFetchNextPageError) buttonLabel = RETRY_LABEL;
  if (isFetchingNextPage) buttonLabel = LOADING_MORE_LABEL;

  return (
    <QueryState
      query={query}
      // Página vazia no meio ainda pode ter outra depois dela.
      isEmpty={(items) => items.length === 0 && !hasNextPage}
      empty={empty}
      loading={loading}
      getErrorMessage={getErrorMessage}
    >
      {(items) => (
        <>
          <ul className={cn("flex min-w-0 flex-col gap-2", className)}>
            {toUniqueItems(items, getKey).map((item) => (
              <li key={getKey(item)}>{renderItem(item)}</li>
            ))}
          </ul>
          <Sentinel onReach={handleReach} />
          {isFetchNextPageError && (
            <Alert variant="destructive">
              <CircleAlertIcon aria-hidden />
              <AlertTitle>{PAGE_ERROR_TITLE}</AlertTitle>
              <AlertDescription>
                {getErrorMessage(query.error)}
              </AlertDescription>
            </Alert>
          )}
          {hasNextPage && (
            // disabled tiraria o foco do botão.
            <Button
              type="button"
              variant="outline"
              className="self-center aria-disabled:opacity-50"
              aria-disabled={isFetchingNextPage || isPaused}
              onClick={handleClick}
            >
              {isFetchingNextPage && (
                <Spinner role="presentation" aria-hidden />
              )}
              {buttonLabel}
            </Button>
          )}
          <p
            ref={statusRef}
            role="status"
            tabIndex={-1}
            className={cn(
              "text-center text-sm text-muted-foreground outline-none",
              hasNextPage && !isPaused && "sr-only",
            )}
          >
            {status}
          </p>
        </>
      )}
    </QueryState>
  );
}
