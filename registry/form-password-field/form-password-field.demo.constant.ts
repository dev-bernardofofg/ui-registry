import type { IPasswordRule } from "@/components/form/form-password-field.interface";

const MIN_LENGTH = 8;

export const PASSWORD_RULES: readonly IPasswordRule[] = [
  {
    label: `Ao menos ${MIN_LENGTH} caracteres`,
    test: (password) => password.length >= MIN_LENGTH,
  },
  {
    label: "Uma letra maiúscula",
    test: (password) => /\p{Lu}/u.test(password),
  },
  { label: "Um número", test: (password) => /\d/.test(password) },
];

export const PASSWORD_FORM_DEFAULTS = {
  account: { current: "", next: "" },
};

export const PASSWORD_FIELD_DEFAULTS = {
  empty: "",
  filled: "senha-de-exemplo",
  invalid: "",
  disabled: "senha-de-exemplo",
};

export const PASSWORD_FIELD_ERRORS = {
  invalid: { type: "manual", message: "Informe a senha" },
};
