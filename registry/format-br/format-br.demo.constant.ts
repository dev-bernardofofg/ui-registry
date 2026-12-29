import {
  formatCep,
  formatCnpj,
  formatCpf,
  formatCurrency,
  formatDate,
  formatDateTime,
  formatDocument,
  formatNumber,
  formatPhone,
  isValidCep,
  isValidCnpj,
  isValidCpf,
  isValidDate,
  isValidPhone,
  maskCep,
  maskCnpj,
  maskCpf,
  maskPhone,
} from "@/lib/format-br";

import type { IFormatGroup } from "./format-br.demo.interface";
import { toMaskRow, toNumberRow, toTextRows } from "./format-br.demo.mapper";

export const FORMAT_GROUPS: IFormatGroup[] = [
  {
    title: "Moeda",
    usage: "formatCurrency",
    rows: [
      toNumberRow("Valor", 1234567.89, formatCurrency),
      toNumberRow("Negativo", -12.5, formatCurrency),
      toNumberRow("Arredonda", 1.005, formatCurrency),
      toNumberRow("Não é número", Number.NaN, formatCurrency),
    ],
  },
  {
    title: "Número",
    usage: "formatNumber",
    rows: [
      toNumberRow("Milhar", 1234.5, formatNumber),
      toNumberRow("Até 3 casas", 0.12345, formatNumber),
      toNumberRow("Zero negativo", -0, formatNumber),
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
    title: "Data e hora",
    usage: "formatDateTime, isValidDate",
    rows: toTextRows({
      format: formatDateTime,
      validate: isValidDate,
      valuesByDescription: {
        "Instante em UTC, relógio de São Paulo": "2026-03-10T02:59:00Z",
        "Meia-noite": "2026-03-10T00:00:00-03:00",
        "Data sem hora": "2026-03-10",
        "Sem fuso": "2026-03-10T10:00:00",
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
    title: "CPF ou CNPJ",
    usage: "formatDocument",
    rows: [
      toMaskRow("CPF", "01234567890", formatDocument),
      toMaskRow("CNPJ com letras", "12abc34501de35", formatDocument),
      toMaskRow("Nem um nem outro", "Isento", formatDocument),
    ],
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
    title: "CEP",
    usage: "formatCep, isValidCep",
    rows: toTextRows({
      format: formatCep,
      validate: isValidCep,
      valuesByDescription: {
        Válido: "01310100",
        "Sem o zero à esquerda": "1310100",
        "Começo que não existe": "00310100",
        Vazio: "",
      },
    }),
  },
  {
    title: "Máscara parcial",
    usage: "maskCpf, maskCnpj, maskPhone, maskCep, maskDocument",
    rows: [
      toMaskRow("CPF pela metade", "1114447", maskCpf),
      toMaskRow("CNPJ com letras", "12abc345", maskCnpj),
      toMaskRow("Celular pela metade", "819000", maskPhone),
      toMaskRow("CEP pela metade", "013101", maskCep),
      toMaskRow("Telefone de outro país", "+51 987 654 321", maskPhone),
    ],
  },
];
