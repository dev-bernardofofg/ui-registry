import {
  isValidCep,
  isValidCnpj,
  isValidCpf,
  isValidPhone,
  normalizeCep,
  normalizeDocument,
  normalizePhone,
} from "@/lib/format-br";

import type { ITextSchemaInput } from "./zod-br.interface";

// ui-registry: zod-br v0.4.0
export const CPF_RULE: ITextSchemaInput = {
  requiredMessage: "Informe o CPF",
  invalidMessage: "CPF inválido",
  isValid: isValidCpf,
  normalize: normalizeDocument,
};

export const CNPJ_RULE: ITextSchemaInput = {
  requiredMessage: "Informe o CNPJ",
  invalidMessage: "CNPJ inválido",
  isValid: isValidCnpj,
  normalize: normalizeDocument,
};

export const CPF_OR_CNPJ_RULE: ITextSchemaInput = {
  requiredMessage: "Informe o CPF ou CNPJ",
  invalidMessage: "CPF ou CNPJ inválido",
  isValid: (value) => isValidCpf(value) || isValidCnpj(value),
  normalize: normalizeDocument,
};

export const PHONE_RULE: ITextSchemaInput = {
  requiredMessage: "Informe o telefone",
  invalidMessage: "Telefone inválido",
  isValid: isValidPhone,
  normalize: normalizePhone,
};

export const CEP_RULE: ITextSchemaInput = {
  requiredMessage: "Informe o CEP",
  invalidMessage: "CEP inválido",
  isValid: isValidCep,
  normalize: normalizeCep,
};

// Menos que isso vira zero em centavos.
export const CURRENCY_MIN = 0.01;
export const CURRENCY_REQUIRED_MESSAGE = "Informe o valor";
export const CURRENCY_POSITIVE_MESSAGE = "Informe um valor maior que zero";
