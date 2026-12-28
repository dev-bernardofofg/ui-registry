import type { IFormRadioOption } from "@/components/form/form-radio-group-field.interface";

export const PERIOD_OPTIONS: readonly IFormRadioOption[] = [
  { label: "Manhã", value: "morning" },
  { label: "Tarde", value: "afternoon" },
  { label: "Noite", value: "night" },
];

export const PLAN_OPTIONS: readonly IFormRadioOption[] = [
  {
    label: "Básico",
    value: "basic plan",
    description: "Para começar, com uma pessoa.",
  },
  {
    label: "Equipe",
    value: "team plan",
    description: "Até dez pessoas e relatórios.",
  },
  {
    label: "Empresa",
    value: "company plan",
    description: "Em breve.",
    disabled: true,
  },
];

export const PLAN_VALUES = ["basic plan", "team plan", "company plan"];
// Salvo antes, e hoje fora das opções.
export const OLD_PLAN = "old plan";

export const RADIO_FORM_DEFAULTS = {
  period: "",
  order: { plan: "" },
  note: "",
};

export const RADIO_FIELD_DEFAULTS = {
  empty: "",
  filled: "afternoon",
  invalid: "",
  disabled: "morning",
};

export const RADIO_FIELD_ERRORS = {
  invalid: { type: "manual", message: "Escolha o turno" },
};
