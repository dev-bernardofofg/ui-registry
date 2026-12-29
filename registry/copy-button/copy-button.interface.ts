import type { ComponentProps } from "react";

import type { Button } from "@/components/ui/button";

// ui-registry: copy-button v0.6.0
export type CopyStatus = "idle" | "copied" | "failed";

// Objeto novo a cada cópia: copiar de novo reinicia o tempo do aviso.
export interface ICopyResult {
  status: CopyStatus;
  // O texto copiado: se o value muda, o resultado do anterior não vale mais.
  value: string;
}

export interface ICopyButtonProps extends Omit<
  ComponentProps<typeof Button>,
  "value" | "children" | "onClick" | "onKeyDown" | "asChild" | "type"
> {
  value: string;
  label: string;
  copiedMessage?: string;
  errorMessage?: string;
}
