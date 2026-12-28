"use client";

// ui-registry: dialog-state v0.4.0
import { useCallback, useMemo, useRef, useState } from "react";

import {
  findFocusOrigin,
  isInsideDialog,
  restoreFocus,
} from "@/lib/focus-origin.util";

import type {
  IDialogState,
  IDialogStateValue,
} from "./use-dialog-state.interface";

export function useDialogState<TData = undefined>(): IDialogState<TData> {
  const [state, setState] = useState<IDialogStateValue<TData>>({
    open: false,
    data: undefined,
    contentKey: 0,
  });
  const originRef = useRef<HTMLElement | null>(null);

  // useCallback e useMemo: em projeto sem o React Compiler, abrir em useEffect entraria em laço.
  const openWith = useCallback((data?: TData) => {
    const origin = findFocusOrigin();
    // "Salvar e criar outro" roda dentro do próprio dialog: quem abriu continua sendo o de antes.
    if (!originRef.current || !isInsideDialog(origin)) {
      originRef.current = origin;
    }
    setState(({ contentKey }) => ({
      open: true,
      data,
      contentKey: contentKey + 1,
    }));
  }, []);

  // O dado fica: sem ele, o conteúdo sumiria durante a animação de saída.
  const close = useCallback(
    () => setState((current) => ({ ...current, open: false })),
    [],
  );

  const onOpenChange = useCallback(
    (open: boolean) => {
      if (open) openWith();
      else close();
    },
    [openWith, close],
  );

  const onCloseAutoFocus = useCallback((event: Event) => {
    restoreFocus(event, originRef.current);
    originRef.current = null;
  }, []);

  return useMemo(
    () => ({ ...state, openWith, close, onOpenChange, onCloseAutoFocus }),
    [state, openWith, close, onOpenChange, onCloseAutoFocus],
  );
}
