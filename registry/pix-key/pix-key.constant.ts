import type { PixKeyType } from "./pix-key.interface";

// ui-registry: pix-key v0.4.0
export const PIX_KEY_LABELS: Record<PixKeyType, string> = {
  cpf: "CPF",
  cnpj: "CNPJ",
  phone: "Celular",
  email: "E-mail",
  random: "Chave aleatória",
};

// Pontuação que só um dos dois usa. Sem ela, 11 dígitos podem ser CPF ou celular.
export const CPF_SHAPE_PATTERN = /^\d{3}\.\d{3}\.\d{3}-\d{2}$/;
export const PHONE_SHAPE_PATTERN = /^\(?\d{2}\)?\s*9\d{4}[-\s]\d{4}$/;

export const PHONE_COUNTRY_CODE = "+55";
// O padrão da API DICT, do Banco Central, sobre o texto em minúsculas e com ponto obrigatório no domínio.
export const EMAIL_PATTERN =
  /^[a-z0-9.!#$'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;
// Limite do e-mail como chave Pix.
export const EMAIL_MAX_LENGTH = 77;
export const RANDOM_KEY_PATTERN =
  /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/;
