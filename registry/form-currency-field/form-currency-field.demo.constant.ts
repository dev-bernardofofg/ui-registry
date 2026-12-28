import type { ICurrencyFieldValues } from "./form-currency-field.demo.interface";

export const CURRENCY_FIELD_DEFAULTS: ICurrencyFieldValues = {
  empty: null,
  filled: 4350.5,
  described: null,
  invalid: null,
  disabled: 1234567.89,
};

export const CURRENCY_FIELD_ERRORS = {
  invalid: { type: "manual", message: "Informe o valor" },
};
