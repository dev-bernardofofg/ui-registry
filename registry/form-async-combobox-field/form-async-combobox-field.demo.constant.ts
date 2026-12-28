import type { IFormComboboxOption } from "@/components/form/form-combobox-field.interface";

export const CUSTOMER_OPTIONS: readonly IFormComboboxOption[] = [
  { label: "Alice Moura", value: "p-01" },
  { label: "Ana Beatriz Lopes", value: "p-02" },
  { label: "Anderson Freitas", value: "p-03" },
  { label: "André Vasconcelos", value: "p-04" },
  { label: "Bianca Torres", value: "p-05" },
  { label: "Caio Menezes", value: "p-06" },
  { label: "Daniela Prado", value: "p-07" },
  { label: "Eduardo Sales", value: "p-08" },
  { label: "Fábio Nogueira", value: "p-09" },
  { label: "Gabriela Pires", value: "p-10" },
  { label: "Heitor Campos", value: "p-11" },
  { label: "Íris Cardoso", value: "p-12" },
  { label: "Joana Farias", value: "p-13" },
  { label: "Karina Bastos", value: "p-14" },
  { label: "Zélia Andrade", value: "p-15" },
];

// Como numa API de verdade: o último cliente não está na primeira página.
export const PAGE_SIZE = 12;
export const REMOVED_CUSTOMERS = 2;
export const SELECTED_CUSTOMER: IFormComboboxOption = {
  label: "Zélia Andrade",
  value: "p-15",
};

export const FIRST_CUSTOMER: IFormComboboxOption = {
  label: "Alice Moura",
  value: "p-01",
};
export const RENAMED_CUSTOMER: IFormComboboxOption = {
  label: "Alice Moura Lima",
  value: "p-01",
};

// A busca de uma letra demora mais: a resposta dela chega depois da seguinte.
export const SHORT_SEARCH_DELAY_MS = 1500;
export const SEARCH_RESPONSE_DELAY_MS = 150;

export const ASYNC_FORM_DEFAULTS = {
  customerId: "",
  items: [{ sellerId: "" }],
};

export const ASYNC_FIELD_DEFAULTS = {
  edit: SELECTED_CUSTOMER.value,
  failing: "",
  invalid: "",
  disabled: SELECTED_CUSTOMER.value,
  changing: FIRST_CUSTOMER.value,
  dialog: "",
};

export const ASYNC_FIELD_ERRORS = {
  invalid: { type: "manual", message: "Escolha o responsável" },
};
