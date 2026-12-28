export const TEXT_FIELD_DEFAULTS = {
  empty: "",
  filled: "Ana Souza",
  described: "",
  password: "",
  invalid: "ana@",
  disabled: "ana@example.com",
  document: "",
  // Sem máscara, como a API costuma mandar.
  cpf: "11144477735",
  phone: "",
};

export const TEXT_FIELD_ERRORS = {
  invalid: { type: "manual", message: "Informe um e-mail válido" },
};
