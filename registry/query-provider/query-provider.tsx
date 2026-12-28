"use client";

// ui-registry: query-provider v0.4.0
import { QueryClientProvider } from "@tanstack/react-query";
import { useLayoutEffect, useState } from "react";

import { getQueryClientHolder } from "@/lib/query-client";

import type { IQueryProviderProps } from "./query-provider.interface";

export function QueryProvider({
  children,
  onError,
  mutationCallbacks,
}: IQueryProviderProps) {
  const [holder] = useState(() => {
    const newHolder = getQueryClientHolder();
    // Se a tela suspende sem Suspense aqui dentro, a primeira busca pode falhar antes de o provider montar.
    if (typeof window !== "undefined") {
      newHolder.setHandlers({ onError, mutationCallbacks });
    }
    return newHolder;
  });

  useLayoutEffect(() => {
    holder.setHandlers({ onError, mutationCallbacks });
  }, [holder, onError, mutationCallbacks]);

  return (
    <QueryClientProvider client={holder.client}>{children}</QueryClientProvider>
  );
}
