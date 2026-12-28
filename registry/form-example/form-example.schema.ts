import { z } from "zod";

import {
  isValidCnpj,
  isValidCpf,
  isValidPhone,
  normalizeDocument,
  normalizePhone,
} from "@/lib/format-br";

import { CONTACT_CHANNELS } from "./form-example.constant";

// ui-registry: form-example v0.4.0
// A saída vai sem máscara para a API. A máscara volta só na exibição, no mapper.
export const customerSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome"),
  document: z
    .string()
    .refine(
      (value) => isValidCpf(value) || isValidCnpj(value),
      "Informe um CPF ou CNPJ válido",
    )
    .transform(normalizeDocument),
  phone: z
    .string()
    .refine(isValidPhone, "Informe um telefone válido com DDD")
    .transform(normalizePhone),
  contactChannel: z
    .string()
    .pipe(z.enum(CONTACT_CHANNELS, "Escolha o canal de contato")),
});
