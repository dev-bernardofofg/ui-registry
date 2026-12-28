import type { IFormComboboxOption } from "@/components/form/form-combobox-field.interface";

export const MAX_TOPICS = 3;

export const TOPIC_OPTIONS: readonly IFormComboboxOption[] = [
  { label: "Administração", value: "t-01" },
  { label: "Arquitetura", value: "t-02" },
  { label: "Astronomia", value: "t-03", disabled: true },
  { label: "Biologia", value: "t-04" },
  { label: "Ciência de dados", value: "t-05" },
  { label: "Culinária", value: "t-06" },
  { label: "Economia", value: "t-07" },
  { label: "Educação física", value: "t-08" },
  { label: "Filosofia", value: "t-09" },
  { label: "Física", value: "t-10" },
  { label: "Fotografia", value: "t-11" },
  { label: "História", value: "t-12" },
  { label: "Música", value: "t-13" },
  { label: "Química", value: "t-14" },
];

export const SCIENCE_OPTIONS: readonly IFormComboboxOption[] = [
  { label: "Biologia", value: "t-04" },
  { label: "Física", value: "t-10" },
  { label: "Química", value: "t-14" },
];

// Fora da ordem das opções, como uma API pode mandar.
export const SAVED_TOPICS = { topics: ["t-13", "t-04"] };

export const MULTI_SELECT_FORM_DEFAULTS: Record<"topics", string[]> = {
  topics: [],
};

export const MULTI_SELECT_FIELD_DEFAULTS: Record<
  | "empty"
  | "filled"
  | "invalid"
  | "disabled"
  | "locked"
  | "changing"
  | "dialog",
  string[]
> = {
  empty: [],
  filled: ["t-05", "t-08", "t-12"],
  invalid: [],
  disabled: ["t-04"],
  locked: ["t-03", "t-04", "t-12"],
  changing: ["t-06"],
  dialog: [],
};

export const MULTI_SELECT_FIELD_ERRORS = {
  invalid: { type: "manual", message: "Escolha ao menos um assunto" },
};
