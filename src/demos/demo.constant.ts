import {
  formatCnpj,
  formatCpf,
  formatDate,
  formatPhone,
  isValidCnpj,
  isValidCpf,
  isValidDate,
  isValidPhone,
  maskCnpj,
  maskCpf,
  maskPhone,
} from "@/lib/format-br";

import type { ICurrencyFieldValues, IFormatGroup } from "./demo.interface";
import { toCurrencyRow, toMaskRow, toTextRows } from "./demo.mapper";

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

export const TEXTAREA_FIELD_DEFAULTS = {
  empty: "",
  filled: "Entrega pela manhã.\nTocar a campainha duas vezes.",
  described: "",
  invalid: "",
  disabled: "Pedido concluído.",
};

export const TEXTAREA_FIELD_ERRORS = {
  invalid: { type: "manual", message: "Informe o motivo" },
};

export const SWITCH_FIELD_DEFAULTS = {
  empty: false,
  filled: true,
  described: false,
  invalid: false,
  disabled: true,
};

export const SWITCH_FIELD_ERRORS = {
  invalid: { type: "manual", message: "Ative para continuar" },
};

export const STATE_OPTIONS = [
  { label: "Bahia", value: "BA" },
  { label: "Paraíba", value: "PB" },
  { label: "Pernambuco", value: "PE" },
  { label: "Sergipe (indisponível)", value: "SE", disabled: true },
];

export const SELECT_FIELD_DEFAULTS = {
  empty: "",
  filled: "PE",
  described: "",
  tall: "",
  invalid: "",
  disabled: "PB",
};

export const SELECT_FIELD_ERRORS = {
  invalid: { type: "manual", message: "Escolha o estado" },
};

export const FORMAT_GROUPS: IFormatGroup[] = [
  {
    title: "Moeda",
    usage: "formatCurrency",
    rows: [
      toCurrencyRow("Valor", 1234567.89),
      toCurrencyRow("Negativo", -12.5),
      toCurrencyRow("Arredonda", 1.005),
      toCurrencyRow("Não é número", Number.NaN),
    ],
  },
  {
    title: "Data",
    usage: "formatDate, isValidDate",
    rows: toTextRows({
      format: formatDate,
      validate: isValidDate,
      valuesByDescription: {
        "Data sem hora": "2026-03-10",
        "Instante em UTC, dia de São Paulo": "2026-03-10T02:00:00Z",
        "Dia que não existe": "2026-02-30",
        Vazio: "",
      },
    }),
  },
  {
    title: "CPF",
    usage: "formatCpf, isValidCpf",
    rows: toTextRows({
      format: formatCpf,
      validate: isValidCpf,
      valuesByDescription: {
        Válido: "11144477735",
        "Dígito errado": "11144477700",
        Incompleto: "111444",
        Vazio: "",
      },
    }),
  },
  {
    title: "CNPJ",
    usage: "formatCnpj, isValidCnpj",
    rows: toTextRows({
      format: formatCnpj,
      validate: isValidCnpj,
      valuesByDescription: {
        Numérico: "12345678000195",
        Alfanumérico: "12abc34501de35",
        "Dígito errado": "12ABC34501DE34",
        Vazio: "",
      },
    }),
  },
  {
    title: "Telefone",
    usage: "formatPhone, isValidPhone",
    rows: toTextRows({
      format: formatPhone,
      validate: isValidPhone,
      valuesByDescription: {
        Celular: "81900001234",
        "Fixo com +55": "+558130000000",
        "Sem DDD": "900001234",
        Vazio: "",
      },
    }),
  },
  {
    title: "Máscara parcial",
    usage: "maskCpf, maskCnpj, maskPhone, maskDocument",
    rows: [
      toMaskRow("CPF pela metade", "1114447", maskCpf),
      toMaskRow("CNPJ com letras", "12abc345", maskCnpj),
      toMaskRow("Celular pela metade", "819000", maskPhone),
      toMaskRow("Telefone de outro país", "+51 987 654 321", maskPhone),
    ],
  },
];
