import {
  formatCep,
  formatCnpj,
  formatCpf,
  formatDate,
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
import { toCurrencyRow, toMaskRow, toTextRows } from "./format-br.demo.mapper";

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
