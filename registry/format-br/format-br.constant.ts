export const DEFAULT_TIME_ZONE = "America/Sao_Paulo";
// Criar o formatador é caro, e uma tabela chama formatDate em cada linha. Um por fuso.
export const DATE_FORMATTERS = new Map<string, Intl.DateTimeFormat>();
export const TIME_FORMATTERS = new Map<string, Intl.DateTimeFormat>();

// ui-registry: format-br v0.6.0
export const CURRENCY_FORMATTER = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});
// -0 e -0.001 saem como "-R$ 0,00". signDisplay resolveria, mas exige lib ES2023 no projeto.
export const NEGATIVE_ZERO_CURRENCY = CURRENCY_FORMATTER.format(-0);
export const ZERO_CURRENCY = CURRENCY_FORMATTER.format(0);
export const NUMBER_FORMATTER = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 3,
});
export const NEGATIVE_ZERO_NUMBER = NUMBER_FORMATTER.format(-0);
export const ZERO_NUMBER = NUMBER_FORMATTER.format(0);

export const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
// Sem deslocamento, o dia dependeria do fuso da máquina: o padrão exige Z ou ±hh:mm.
export const ISO_INSTANT_PATTERN =
  /^(\d{4}-\d{2}-\d{2})T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/;

export const DOCUMENT_MASK_PATTERN = /[.\-/\s]/g;
// Rótulo colado junto. Sem espaço ou dois-pontos depois, "CPF" pode ser o começo de um CNPJ com letras.
export const DOCUMENT_LABEL_PATTERN = /^\s*(?:CPF|CNPJ)[\s:]+/i;
export const CPF_PATTERN = /^(\d{3})(\d{3})(\d{3})(\d{2})$/;
// CNPJ alfanumérico, emitido desde 31/07/2026: 12 posições de 0-9 ou A-Z e 2 dígitos verificadores.
export const CNPJ_PATTERN =
  /^([\dA-Z]{2})([\dA-Z]{3})([\dA-Z]{3})([\dA-Z]{4})(\d{2})$/;
// Valor parcial: só o que já foi digitado, sem exigir o tamanho.
export const PARTIAL_DOCUMENT_PATTERN = /^[\dA-Z]*$/;
export const DIGITS_PATTERN = /^\d*$/;
export const CPF_LENGTH = 11;
// No desenho da máscara, "0" é a posição de um caractere.
export const MASK_SLOT = "0";
export const CPF_MASK = "000.000.000-00";
export const CNPJ_MASK = "00.000.000/0000-00";
export const MOBILE_MASK = "(00) 00000-0000";
export const LANDLINE_MASK = "(00) 0000-0000";
export const REPEATED_CHARACTER_PATTERN = /^(.)\1+$/;

export const CHECK_DIGITS_LENGTH = 2;
export const CHECK_DIGIT_MODULO = 11;
export const CHECK_DIGIT_FIRST_WEIGHT = 2;
// Pesos de 2 a 11 no CPF e de 2 a 9, repetidos, no CNPJ.
export const CPF_WEIGHT_CYCLE = 10;
export const CNPJ_WEIGHT_CYCLE = 8;
// Regra da Receita Federal para o CNPJ: valor do caractere = código ASCII - 48.
export const ASCII_ZERO = 48;

// O "+" fica: sem ele, +51 987 654 321, do Peru, viraria um celular do DDD 51.
export const PHONE_MASK_PATTERN = /[().\-\s]/g;
export const PHONE_COUNTRY_CODE_PATTERN = /^\+?55(?=\d{10,11}$)/;
// O 55 só é país com "+", sem parênteses ou antes de outro DDD entre parênteses.
// Sem isto, um dígito a mais em (55) 99321-1234 ou (51) 92282-3174 daria outro telefone válido.
export const COUNTRY_PREFIX_PATTERN =
  /^\s*(?:\(?\+|55(?!\))|\(55\)\s*\(\d{2}\))/;
export const MOBILE_FIRST_DIGIT = "9";
export const MOBILE_PATTERN = /^([1-9]{2})(9\d{4})(\d{4})$/;
export const LANDLINE_PATTERN = /^([1-9]{2})([2-5]\d{3})(\d{4})$/;
export const AREA_CODE_LENGTH = 2;
export const AREA_CODES: readonly string[] = [
  "11",
  "12",
  "13",
  "14",
  "15",
  "16",
  "17",
  "18",
  "19",
  "21",
  "22",
  "24",
  "27",
  "28",
  "31",
  "32",
  "33",
  "34",
  "35",
  "37",
  "38",
  "41",
  "42",
  "43",
  "44",
  "45",
  "46",
  "47",
  "48",
  "49",
  "51",
  "53",
  "54",
  "55",
  "61",
  "62",
  "63",
  "64",
  "65",
  "66",
  "67",
  "68",
  "69",
  "71",
  "73",
  "74",
  "75",
  "77",
  "79",
  "81",
  "82",
  "83",
  "84",
  "85",
  "86",
  "87",
  "88",
  "89",
  "91",
  "92",
  "93",
  "94",
  "95",
  "96",
  "97",
  "98",
  "99",
];

export const CEP_SEPARATOR_PATTERN = /[.\-\s]/g;
export const CEP_LABEL_PATTERN = /^\s*CEP[\s:]+/i;
export const CEP_PATTERN = /^(\d{5})(\d{3})$/;
export const CEP_MASK = "00000-000";
// A numeração começa em 01000-000.
export const INVALID_CEP_START = "00";
