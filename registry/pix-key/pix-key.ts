import {
  formatCnpj,
  formatCpf,
  formatPhone,
  isValidCnpj,
  isValidCpf,
  isValidPhone,
  normalizeDocument,
  normalizePhone,
} from "@/lib/format-br";
import { MOBILE_PATTERN } from "@/lib/format-br.constant";

import {
  CPF_SHAPE_PATTERN,
  EMAIL_MAX_LENGTH,
  EMAIL_PATTERN,
  PHONE_COUNTRY_CODE,
  PHONE_SHAPE_PATTERN,
  RANDOM_KEY_PATTERN,
} from "./pix-key.constant";
import type { PixKeyType } from "./pix-key.interface";

// ui-registry: pix-key v0.6.1
const isMobile = (text: string) =>
  isValidPhone(text) && MOBILE_PATTERN.test(normalizePhone(text));

const isEmail = (text: string) =>
  text.length <= EMAIL_MAX_LENGTH && EMAIL_PATTERN.test(text.toLowerCase());

// Devolve todos os tipos que servem. Dois tipos: quem sabe qual é o certo é a pessoa.
export function detectPixKey(text: string): PixKeyType[] {
  const key = text.trim();
  const types: PixKeyType[] = [];
  if (isValidCpf(key) && !PHONE_SHAPE_PATTERN.test(key)) types.push("cpf");
  if (isMobile(key) && !CPF_SHAPE_PATTERN.test(key)) types.push("phone");
  if (isValidCnpj(key)) types.push("cnpj");
  if (isEmail(key)) types.push("email");
  if (RANDOM_KEY_PATTERN.test(key.toLowerCase())) types.push("random");
  return types;
}

export function isValidPixKey(text: string, type?: PixKeyType) {
  const types = detectPixKey(text);
  if (type) return types.includes(type);
  return types.length > 0;
}

// Como a API do Pix espera. Chave que não é do tipo volta sem mudança.
export function normalizePixKey(text: string, type: PixKeyType) {
  if (!isValidPixKey(text, type)) return text;
  const key = text.trim();
  if (type === "cpf" || type === "cnpj") return normalizeDocument(key);
  if (type === "phone") return `${PHONE_COUNTRY_CODE}${normalizePhone(key)}`;
  return key.toLowerCase();
}

// Para mostrar na tela.
export function formatPixKey(text: string, type: PixKeyType) {
  const key = normalizePixKey(text, type);
  if (type === "cpf") return formatCpf(key);
  if (type === "cnpj") return formatCnpj(key);
  if (type === "phone") return formatPhone(key);
  return key;
}
