import type {
  INumberFieldValues,
  NumberFormInput,
} from "./form-number-field.demo.interface";

export const NUMBER_FIELD_DEFAULTS: INumberFieldValues = {
  empty: null,
  filled: 1250,
  weight: 72.5,
  temperature: -4,
  invalid: null,
  disabled: 12.5,
};

export const NUMBER_FIELD_ERRORS = {
  invalid: { type: "manual", message: "Informe a idade" },
};

export const MAX_QUANTITY = 10;
export const MAX_PERCENT = 100;
export const MIN_TEMPERATURE = -30;

export const NUMBER_FORM_DEFAULTS: NumberFormInput = {
  quantity: null,
  discount: null,
};
