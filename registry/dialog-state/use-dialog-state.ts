"use client";

// ui-registry: dialog-state v0.6.0
import { useCallback, useMemo, useRef, useState } from "react";

import {
  findFocusOrigin,
  isInsideDialog,
  restoreFocus,
} from "@/lib/focus-origin.util";

import type {
  DialogOpening,
  IDialogState,
  IDialogStateValue,
} from "./use-dialog-state.interface";

export function useDialogState<TData = undefined>(): IDialogState<TData> {
  const [state, setState] = useState<IDialogStateValue<TData>>({
    open: false,
    data: undefined,
    contentKey: 0,
    isLoading: false,
  });
  const originRef = useRef<HTMLElement | null>(null);
  const loadRef = useRef<Promise<TData> | null>(null);

  // useCallback e useMemo: em projeto sem o React Compiler, abrir em useEffect entraria em laço.
  const open = useCallback((opening: DialogOpening<TData>) => {
    const origin = findFocusOrigin();
    // "Salvar e criar outro" roda dentro do próprio dialog: quem abriu continua sendo o de antes.
    if (!originRef.current || !isInsideDialog(origin)) {
      originRef.current = origin;
    }
    setState(({ contentKey }) => ({
      ...opening,
      open: true,
      contentKey: contentKey + 1,
    }));
  }, []);

  const openWith = useCallback(
    (data?: TData) => {
      loadRef.current = null;
      open({ data, isLoading: false });
    },
    [open],
  );

  // O dado fica: sem ele, o conteúdo sumiria durante a animação de saída.
  const close = useCallback(() => {
    loadRef.current = null;
    setState((current) => ({ ...current, open: false }));
  }, []);

  const openLoading = useCallback(
    async (load: Promise<TData>) => {
      loadRef.current = load;
      open({ data: undefined, isLoading: true });
      try {
        const data = await load;
        // Quem fechou ou abriu outro registro durante a espera não recebe este.
        if (loadRef.current !== load) return;
        loadRef.current = null;
        setState((current) => ({ ...current, data, isLoading: false }));
      } catch {
        // Quem fez a busca avisa da falha.
        if (loadRef.current === load) close();
      }
    },
    [open, close],
  );

  const returnFocusTo = useCallback((elementId: string) => {
    originRef.current = document.getElementById(elementId);
  }, []);

  const onOpenChange = useCallback(
    (isOpen: boolean) => {
      if (isOpen) openWith();
      else close();
    },
    [openWith, close],
  );

  const onCloseAutoFocus = useCallback((event: Event) => {
    restoreFocus(event, originRef.current);
    originRef.current = null;
  }, []);

  return useMemo(
    () => ({
      ...state,
      openWith,
      openLoading,
      returnFocusTo,
      close,
      onOpenChange,
      onCloseAutoFocus,
    }),
    [
      state,
      openWith,
      openLoading,
      returnFocusTo,
      close,
      onOpenChange,
      onCloseAutoFocus,
    ],
  );
}
