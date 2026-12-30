"use client";

// ui-registry: confirm-dialog v0.6.1
import { useState, useSyncExternalStore } from "react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  getConfirmState,
  getServerConfirmState,
  onDialogClosed,
  settleConfirm,
  subscribeConfirm,
  toErrorMessage,
} from "@/lib/confirm";
import {
  CANCEL_TEXT,
  CONFIRM_TEXT,
  PENDING_TEXT,
} from "@/lib/confirm.constant";

export function ConfirmDialog() {
  const { request, isOpen } = useSyncExternalStore(
    subscribeConfirm,
    getConfirmState,
    getServerConfirmState,
  );
  const [isRunning, setIsRunning] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleConfirm = async () => {
    // isOpen: um segundo clique durante a animação de saída repetiria a ação.
    if (!request || !isOpen || isRunning) return;
    const { action, getErrorMessage } = request.options;
    if (!action) {
      settleConfirm(request, true);
      return;
    }
    setErrorMessage("");
    setIsRunning(true);
    try {
      await action();
      settleConfirm(request, true);
    } catch (error) {
      setErrorMessage(toErrorMessage(error, getErrorMessage));
    }
    setIsRunning(false);
  };

  // Esc, Cancelar e fechar por fora chegam aqui.
  const handleOpenChange = (open: boolean) => {
    if (!open && !isRunning) settleConfirm(request, false);
  };

  const handleCloseAutoFocus = (event: Event) => {
    setErrorMessage("");
    onDialogClosed(event);
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={handleOpenChange}>
      {request && (
        <AlertDialogContent
          aria-busy={isRunning}
          onCloseAutoFocus={handleCloseAutoFocus}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>{request.options.title}</AlertDialogTitle>
            <AlertDialogDescription>
              {request.options.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {errorMessage && (
            <p role="alert" className="text-sm text-destructive">
              {errorMessage}
            </p>
          )}
          <AlertDialogFooter>
            {/* aria-disabled, e não disabled: botão desabilitado perde o foco para o body. */}
            <AlertDialogCancel
              aria-disabled={isRunning}
              className="aria-disabled:opacity-50"
            >
              {request.options.cancelText || CANCEL_TEXT}
            </AlertDialogCancel>
            <Button
              type="button"
              variant={request.options.destructive ? "destructive" : "default"}
              aria-disabled={isRunning}
              className="aria-disabled:opacity-50"
              onClick={handleConfirm}
            >
              {isRunning && <Spinner aria-label={PENDING_TEXT} />}
              {request.options.confirmText || CONFIRM_TEXT}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      )}
    </AlertDialog>
  );
}
