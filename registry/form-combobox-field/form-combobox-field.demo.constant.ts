import type { IFormComboboxOption } from "@/components/form/form-combobox-field.interface";

export const CITY_OPTIONS: readonly IFormComboboxOption[] = [
  { label: "Aracaju", value: "c-01" },
  { label: "Belém", value: "c-02" },
  { label: "Belo Horizonte", value: "c-03" },
  { label: "Brasília", value: "c-04" },
  { label: "Cuiabá", value: "c-05" },
  { label: "Curitiba", value: "c-06" },
  { label: "Florianópolis", value: "c-07" },
  { label: "Fortaleza", value: "c-08" },
  { label: "Goiânia", value: "c-09" },
  { label: "João Pessoa", value: "c-10" },
  { label: "Maceió", value: "c-11" },
  { label: "Manaus", value: "c-12", disabled: true },
  { label: "Natal", value: "c-13" },
  { label: "Porto Alegre", value: "c-14" },
  { label: "Recife", value: "c-15" },
  { label: "São Luís", value: "c-16" },
  { label: "São Paulo", value: "c-17" },
  { label: "Vitória", value: "c-18" },
];

export const SOUTH_OPTIONS: readonly IFormComboboxOption[] = [
  { label: "Curitiba", value: "c-06" },
  { label: "Florianópolis", value: "c-07" },
  { label: "Porto Alegre", value: "c-14" },
];

export const FILLED_CITY = "c-15";

export const COMBOBOX_FORM_DEFAULTS = {
  origin: "",
  address: { city: "" },
};

export const COMBOBOX_FIELD_DEFAULTS = {
  empty: "",
  filled: "c-10",
  invalid: "",
  disabled: "c-15",
  changing: "",
  dialog: "",
};

export const COMBOBOX_FIELD_ERRORS = {
  invalid: { type: "manual", message: "Escolha a cidade" },
};
