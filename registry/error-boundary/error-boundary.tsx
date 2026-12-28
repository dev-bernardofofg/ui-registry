"use client";

// ui-registry: error-boundary v0.3.0
import { useQueryErrorResetBoundary } from "@tanstack/react-query";
import { type ErrorInfo, useRef } from "react";
import { ErrorBoundary, type ErrorBoundaryProps } from "react-error-boundary";

import type { IAppErrorBoundaryProps } from "./error-boundary.interface";
import { isNextControlError } from "./error-boundary.util";
import { ErrorFallback } from "./error-fallback";

export function AppErrorBoundary({
  children,
  onError,
  resetKeys,
}: IAppErrorBoundaryProps) {
  const { reset } = useQueryErrorResetBoundary();
  const anchorRef = useRef<HTMLSpanElement>(null);

  const handleError = (error: unknown, info: ErrorInfo) => {
    if (!isNextControlError(error)) onError?.(error, info);
  };

  const handleReset: ErrorBoundaryProps["onReset"] = ({ reason }) => {
    // Sem o reset, a consulta com erro lança o mesmo erro ao montar, sem buscar de novo.
    reset();
    // O botão clicado vai sair da tela, e o foco cairia no body.
    if (reason === "imperative-api") {
      anchorRef.current?.focus({ preventScroll: true });
    }
  };

  return (
    <>
      <span ref={anchorRef} tabIndex={-1} className="sr-only" />
      <ErrorBoundary
        FallbackComponent={ErrorFallback}
        onError={handleError}
        onReset={handleReset}
        resetKeys={resetKeys}
      >
        {children}
      </ErrorBoundary>
    </>
  );
}
