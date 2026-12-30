"use client";

// ui-registry: error-boundary v0.6.1
import type { FallbackProps } from "react-error-boundary";

import { Button } from "@/components/ui/button";

import {
  ERROR_DESCRIPTION,
  ERROR_TITLE,
  RELOAD_TEXT,
  RETRY_TEXT,
} from "./error-boundary.constant";
import { isNextControlError } from "./error-boundary.util";

// Não mostra o `error` de propósito: a mensagem pode trazer endereço interno, SQL ou dado de outra pessoa.
export function ErrorFallback({ error, resetErrorBoundary }: FallbackProps) {
  if (isNextControlError(error)) throw error;

  return (
    <div className="flex min-w-0 flex-col items-start gap-4 rounded-lg border p-6">
      <div role="alert" className="flex flex-col gap-1">
        <p className="font-semibold">{ERROR_TITLE}</p>
        <p className="text-sm text-muted-foreground">{ERROR_DESCRIPTION}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={() => resetErrorBoundary()}>
          {RETRY_TEXT}
        </Button>
        {/* Tela carregada sob demanda que falhou, comum depois de um deploy, só volta recarregando. */}
        <Button
          type="button"
          variant="outline"
          onClick={() => window.location.reload()}
        >
          {RELOAD_TEXT}
        </Button>
      </div>
    </div>
  );
}
