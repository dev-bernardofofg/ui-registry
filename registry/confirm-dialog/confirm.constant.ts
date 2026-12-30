import type { IConfirmState } from "./confirm.interface";

// ui-registry: confirm-dialog v0.6.1
export const CLOSED_STATE: IConfirmState = {
  request: null,
  isOpen: false,
  origin: null,
};
export const MISSING_DIALOG_MESSAGE =
  "confirm(): ponha <ConfirmDialog /> uma vez, na raiz do projeto.";
export const CONFIRM_TEXT = "Confirmar";
export const CANCEL_TEXT = "Cancelar";
export const PENDING_TEXT = "Aguarde";
export const ACTION_ERROR_MESSAGE = "Não foi possível concluir. Tente de novo.";
