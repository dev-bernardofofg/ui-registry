import type { IConfirmOptions } from "@/lib/confirm.interface";

import type { IContactForm } from "./form-unsaved-guard.demo.interface";

export const CONTACT_DEFAULTS: IContactForm = { name: "Ana Exemplo" };
export const NOTE_DEFAULTS = { note: "" };
export const EDIT_PATH = "/editar";
export const LIST_PATH = "/";
export const SAVE_ERROR = new Error("Serviço fora do ar");
export const REMOVE_OPTIONS: IConfirmOptions = {
  title: "Excluir o contato?",
  description: "Esta ação não pode ser desfeita.",
  confirmText: "Excluir",
  destructive: true,
};
