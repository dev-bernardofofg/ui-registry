import type { IConfirmOptions } from "@/lib/confirm.interface";

// ui-registry: form-dialog v0.3.0
export const DISCARD_OPTIONS: IConfirmOptions = {
  title: "Descartar alterações?",
  description: "O que você preencheu não foi salvo.",
  confirmText: "Descartar",
  cancelText: "Continuar editando",
  destructive: true,
};
