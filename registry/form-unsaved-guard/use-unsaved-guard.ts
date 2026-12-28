"use client";

// ui-registry: form-unsaved-guard v0.4.0
import {
  type ShouldBlockFn,
  useBlocker,
  useRouter,
} from "@tanstack/react-router";
import { useCallback, useEffect, useRef } from "react";
import type { Control, FieldValues } from "react-hook-form";

import { confirm, dismissConfirm } from "@/lib/confirm";
import type { IConfirmOptions } from "@/lib/confirm.interface";

import { LEAVE_OPTIONS } from "./use-unsaved-guard.constant";

export function useUnsavedGuard<
  TFieldValues extends FieldValues,
  TTransformedValues,
>(control: Control<TFieldValues, unknown, TTransformedValues>) {
  const { history } = useRouter();
  // A pergunta aberta. Um objeto por pergunta: é por ele que a limpeza acha a deste formulário.
  const questionRef = useRef<IConfirmOptions>(undefined);
  const hasMovedAgainRef = useRef(false);

  // Lido na hora, e não do formState: em reset() seguido de navigate(), a tela ainda não renderizou,
  // e o isDirty dela ainda diz que há alteração.
  const isDirty = useCallback(() => control._getDirty(), [control]);

  const shouldBlockFn = useCallback<ShouldBlockFn>(
    async ({ current, next, action }) => {
      // O botão Voltar do navegador funciona com a pergunta aberta.
      if (questionRef.current) hasMovedAgainRef.current = true;
      // Trocar a busca ou a aba na mesma rota não desmonta o formulário.
      if (current.pathname === next.pathname) return false;
      if (!isDirty()) return false;
      if (questionRef.current) return true;

      // No Voltar, o navegador já andou quando a pergunta abre, e bloquear é andar de volta.
      const isBrowserMove = action !== "PUSH" && action !== "REPLACE";
      const formIndex = history.location.state.__TSR_index;
      const delta = Number(window.history.state?.__TSR_index) - formIndex;
      const question = { ...LEAVE_OPTIONS };
      questionRef.current = question;
      hasMovedAgainRef.current = false;
      try {
        const isConfirmed = await confirm(question);
        // O bloqueio da segunda volta já trouxe o navegador para o formulário: bloquear a primeira
        // andaria uma vez a mais, e liberá-la não sairia do lugar.
        if (isBrowserMove && hasMovedAgainRef.current) {
          if (isConfirmed) history.go(delta, { ignoreBlocker: true });
          return false;
        }
        return !isConfirmed;
      } finally {
        questionRef.current = undefined;
      }
    },
    [history, isDirty],
  );

  // O envio terminou com a pergunta na tela, e o formulário já saiu: não há mais o que perder.
  useEffect(
    () => () => {
      if (!questionRef.current) return;
      hasMovedAgainRef.current = true;
      dismissConfirm(questionRef.current);
    },
    [],
  );

  useBlocker({ shouldBlockFn, enableBeforeUnload: isDirty });
}
