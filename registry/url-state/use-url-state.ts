"use client";

// ui-registry: url-state v0.6.0
import { useCallback, useMemo } from "react";
import type { z } from "zod";

import { parseSearch, patchSearch } from "@/lib/url-state";
import type {
  ReadableSearchParams,
  SearchSchema,
  SetSearch,
} from "@/lib/url-state.interface";
import { isHistoryReplaced } from "@/lib/url-state.util";

export function useUrlState<TSchema extends SearchSchema>(
  schema: TSchema,
  params: ReadableSearchParams,
): [z.output<TSchema>, SetSearch<z.output<TSchema>>] {
  const text = params.toString();
  const search = useMemo(
    () => parseSearch(schema, new URLSearchParams(text)),
    [schema, text],
  );

  const setSearch: SetSearch<z.output<TSchema>> = useCallback(
    async (patch, { replace = isHistoryReplaced(patch) } = {}) => {
      // Lido na hora: duas mudanças seguidas chegam antes de a tela desenhar a primeira.
      const { pathname, search: current, hash } = window.location;
      const next = patchSearch(schema, patch, new URLSearchParams(current));
      if (next === current) return;
      const url = `${pathname}${next}${hash}`;
      // O Next.js acompanha estes dois métodos e atualiza o useSearchParams, sem ir ao servidor.
      if (replace) window.history.replaceState(null, "", url);
      else window.history.pushState(null, "", url);
    },
    [schema],
  );

  return [search, setSearch];
}
