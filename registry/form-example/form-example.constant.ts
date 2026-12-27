import type { IFormSelectOption } from "@/components/form/form-select-field.interface";

import type { CustomerFormInput } from "./form-example.interface";

// ui-registry: form-example v0.2.0
export const CONTACT_CHANNELS = ["call", "message", "email"] as const;

export const CONTACT_CHANNEL_OPTIONS: IFormSelectOption[] = [
  { label: "Ligação", value: "call" },
  { label: "Mensagem", value: "message" },
  { label: "E-mail", value: "email" },
];

export const CUSTOMER_FORM_DEFAULTS: CustomerFormInput = {
  name: "",
  document: "",
  phone: "",
  contactChannel: "",
};

export const SUBMIT_ERROR_MESSAGE =
  "Não foi possível salvar. Confira a conexão e tente de novo.";
