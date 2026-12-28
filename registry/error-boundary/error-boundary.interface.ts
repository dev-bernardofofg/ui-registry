import type { ErrorInfo, ReactNode } from "react";

// ui-registry: error-boundary v0.4.0
export interface IAppErrorBoundaryProps {
  children: ReactNode;
  // Para o serviço de monitoramento. O erro não aparece na tela.
  onError?: (error: unknown, info: ErrorInfo) => void;
  // Mudou um valor, a tela tenta de novo sozinha. Use o caminho da rota.
  resetKeys?: unknown[];
}
