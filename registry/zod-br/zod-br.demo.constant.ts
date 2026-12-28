import type { CustomerInput } from "./zod-br.demo.interface";

export const CUSTOMER_DEFAULTS: CustomerInput = {
  document: "",
  phone: "",
  cep: "",
  limit: null,
};
