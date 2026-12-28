import type { IFormCheckboxOption } from "@/components/form/form-checkbox-group-field.interface";

import type { ICheckboxGroupValues } from "./form-checkbox-group-field.demo.interface";

export const CHANNEL_OPTIONS: readonly IFormCheckboxOption[] = [
  { label: "Telefone", value: "phone", disabled: true },
  { label: "E-mail", value: "email" },
  {
    label: "Mensagem de texto",
    value: "text message",
    description: "Pode ter custo da operadora.",
  },
  { label: "Aplicativo", value: "app" },
];

// Fora da ordem das opções, como uma API pode mandar.
export const SAVED_CHANNELS = { channels: ["app", "email"], note: "" };
export const CHANNEL_VALUES = CHANNEL_OPTIONS.map(({ value }) => value);
// Salvo antes, e hoje fora das opções.
export const OLD_CHANNELS = ["fax"];

export const CHECKBOX_GROUP_FORM_DEFAULTS: ICheckboxGroupValues = {
  channels: [],
  note: "",
};

export const CHECKBOX_GROUP_FIELD_DEFAULTS: Record<
  "empty" | "filled" | "invalid" | "disabled" | "old",
  string[]
> = {
  empty: [],
  filled: ["email", "app"],
  invalid: [],
  disabled: ["email"],
  old: ["fax", "email"],
};

export const CHECKBOX_GROUP_FIELD_ERRORS = {
  invalid: { type: "manual", message: "Escolha ao menos um canal" },
};
