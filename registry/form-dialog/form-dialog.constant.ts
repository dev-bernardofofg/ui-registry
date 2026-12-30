import type { IConfirmOptions } from "@/lib/confirm.interface";

// ui-registry: form-dialog v0.6.1
export const LOADING_TEXT = "Carregando...";

// A ordem do documento é a da tela. O que tem tabIndex -1 não recebe Tab, e também não recebe o foco aqui.
export const FIRST_FIELD_SELECTOR = [
  'input:not([type="hidden"])',
  "select",
  "textarea",
  "button",
  '[tabindex="0"]',
]
  .map((selector) => `${selector}:not(:disabled, [tabindex="-1"])`)
  .join(", ");

export const DISCARD_OPTIONS: IConfirmOptions = {
  title: "Descartar alterações?",
  description: "O que você preencheu não foi salvo.",
  confirmText: "Descartar",
  cancelText: "Continuar editando",
  destructive: true,
};
