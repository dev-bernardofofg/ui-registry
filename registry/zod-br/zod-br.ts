import { z } from "zod";

import {
  CEP_RULE,
  CNPJ_RULE,
  CPF_OR_CNPJ_RULE,
  CPF_RULE,
  CURRENCY_MIN,
  CURRENCY_POSITIVE_MESSAGE,
  CURRENCY_REQUIRED_MESSAGE,
  PHONE_RULE,
} from "./zod-br.constant";
import type { ITextSchemaInput, IZodBrOptions } from "./zod-br.interface";

// ui-registry: zod-br v0.6.0
function createTextSchemas(rule: ITextSchemaInput) {
  const { requiredMessage, invalidMessage, isValid, normalize } = rule;
  return {
    required: ({ message }: IZodBrOptions = {}) =>
      z
        .string(message || requiredMessage)
        .trim()
        // abort: vazio daria também a mensagem de inválido.
        .min(1, { error: message || requiredMessage, abort: true })
        // Valida o texto como veio. Limpar antes faria "123abc" passar por "123".
        .refine(isValid, message || invalidMessage)
        .transform(normalize),
    // z.literal("").or(cpf()) trocaria "CPF inválido" por "Invalid input".
    optional: ({ message }: IZodBrOptions = {}) =>
      z
        .string(message || invalidMessage)
        .trim()
        .refine((value) => !value || isValid(value), message || invalidMessage)
        .transform(normalize),
  };
}

export const { required: cpf, optional: optionalCpf } =
  createTextSchemas(CPF_RULE);
export const { required: cnpj, optional: optionalCnpj } =
  createTextSchemas(CNPJ_RULE);
export const { required: cpfOrCnpj, optional: optionalCpfOrCnpj } =
  createTextSchemas(CPF_OR_CNPJ_RULE);
export const { required: phone, optional: optionalPhone } =
  createTextSchemas(PHONE_RULE);
export const { required: cep, optional: optionalCep } =
  createTextSchemas(CEP_RULE);

// Entra number | null, como o form-currency-field guarda, e sai number.
export const currency = ({ message }: IZodBrOptions = {}) =>
  z
    .number(message || CURRENCY_REQUIRED_MESSAGE)
    .nullable()
    .pipe(
      z
        .number(message || CURRENCY_REQUIRED_MESSAGE)
        .min(CURRENCY_MIN, message || CURRENCY_POSITIVE_MESSAGE),
    );

export const optionalCurrency = ({ message }: IZodBrOptions = {}) =>
  z
    .number(message || CURRENCY_REQUIRED_MESSAGE)
    .min(CURRENCY_MIN, message || CURRENCY_POSITIVE_MESSAGE)
    .nullable();
