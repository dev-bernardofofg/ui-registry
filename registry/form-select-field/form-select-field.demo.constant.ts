export const STATE_OPTIONS = [
  { label: "Bahia", value: "BA" },
  { label: "Paraíba", value: "PB" },
  { label: "Pernambuco", value: "PE" },
  { label: "Sergipe (indisponível)", value: "SE", disabled: true },
];

export const SELECT_FIELD_DEFAULTS = {
  empty: "",
  filled: "PE",
  described: "",
  tall: "",
  invalid: "",
  disabled: "PB",
};

export const SELECT_FIELD_ERRORS = {
  invalid: { type: "manual", message: "Escolha o estado" },
};

export const SELECT_FORM_DEFAULTS = { state: "", note: "" };
