import type { IConfirmOptions } from "@/lib/confirm.interface";

// ui-registry: form-unsaved-guard v0.4.0
export const LEAVE_OPTIONS: IConfirmOptions = {
  title: "Sair sem salvar?",
  description: "O que você preencheu nesta tela será perdido.",
  confirmText: "Sair sem salvar",
  cancelText: "Continuar editando",
  destructive: true,
};
