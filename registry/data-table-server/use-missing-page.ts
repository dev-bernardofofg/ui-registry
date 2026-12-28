"use client";

// ui-registry: data-table-server v0.5.0
import { useEffect, useRef } from "react";

import type { IMissingPageInput } from "./data-table-server.interface";
import { toExistingPage } from "./data-table-server.util";

export function useMissingPage({
  page,
  isPageNotFound,
  hasLoaded,
  onChange,
}: IMissingPageInput) {
  const lastMissingRef = useRef<number>(undefined);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  });

  useEffect(() => {
    if (hasLoaded) lastMissingRef.current = undefined;
  }, [hasLoaded]);

  useEffect(() => {
    if (!isPageNotFound) return;
    const nextPage = toExistingPage(page, lastMissingRef.current);
    lastMissingRef.current = page;
    onChangeRef.current({ page: nextPage }, { replace: true });
  }, [page, isPageNotFound]);
}
