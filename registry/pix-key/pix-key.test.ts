import { describe, expect, it } from "vitest";

import {
  detectPixKey,
  formatPixKey,
  isValidPixKey,
  normalizePixKey,
} from "@/lib/pix-key";

const RANDOM_KEY = "123e4567-e89b-42d3-a456-426614174000";
// CPF com dígitos certos que também é um celular do DDD 81.
const AMBIGUOUS_KEY = "81900001284";

describe("detectPixKey", () => {
  it.each([
    ["11144477735", ["cpf"]],
    ["111.444.777-35", ["cpf"]],
    ["81900001234", ["phone"]],
    ["(81) 90000-1234", ["phone"]],
    ["+5581900001234", ["phone"]],
    ["5581900001234", ["phone"]],
    ["12345678000195", ["cnpj"]],
    ["12.ABC.345/01DE-35", ["cnpj"]],
    ["12abc34501de35", ["cnpj"]],
    ["ana@example.com", ["email"]],
    [" Ana@Example.com ", ["email"]],
    ["ana.b+loja_1@sub.example.com.br", ["email"]],
    [RANDOM_KEY, ["random"]],
    [RANDOM_KEY.toUpperCase(), ["random"]],
  ])("%s é %j", (text, expected) => {
    expect(detectPixKey(text)).toEqual(expected);
  });

  it("diz os dois tipos quando 11 dígitos são CPF e celular", () => {
    expect(detectPixKey(AMBIGUOUS_KEY)).toEqual(["cpf", "phone"]);
  });

  it.each([
    ["819.000.012-84", ["cpf"]],
    ["(81) 90000-1284", ["phone"]],
    ["81 90000-1284", ["phone"]],
    ["+55 81 90000-1284", ["phone"]],
    ["CPF: 81900001284", ["cpf"]],
  ])("a pontuação de %s resolve a dúvida", (text, expected) => {
    expect(detectPixKey(text)).toEqual(expected);
  });

  it.each([
    "",
    "11144477700",
    "00000000000",
    // Fixo não é chave Pix.
    "8130000000",
    "(20) 90000-1234",
    "+51 987 654 321",
    "ana@example",
    "ana@exam ple.com",
    // O Banco Central recusa.
    "ana@example.com,",
    "ana@example.com;",
    "<ana@example.com>",
    "mailto:ana@example.com",
    "joão@example.com",
    "ana@exa_mple.com",
    "ana@-example.com",
    `${"a".repeat(70)}@example.com`,
    "123e4567e89b42d3a456426614174000",
    "12345678000196",
  ])("%j não é chave", (text) => {
    expect(detectPixKey(text)).toEqual([]);
    expect(isValidPixKey(text)).toBe(false);
  });
});

describe("com o tipo escolhido", () => {
  it("confere só aquele tipo", () => {
    expect(isValidPixKey(AMBIGUOUS_KEY, "phone")).toBe(true);
    expect(isValidPixKey(AMBIGUOUS_KEY, "cpf")).toBe(true);
    expect(isValidPixKey(AMBIGUOUS_KEY, "cnpj")).toBe(false);
  });

  it.each([
    ["(81) 90000-1284", "phone", "+5581900001284"],
    ["+55 81 90000-1284", "phone", "+5581900001284"],
    ["819.000.012-84", "cpf", "81900001284"],
    ["12.abc.345/01de-35", "cnpj", "12ABC34501DE35"],
    [" Ana@Example.com", "email", "ana@example.com"],
    [RANDOM_KEY.toUpperCase(), "random", RANDOM_KEY],
    ["ana@example.com", "cpf", "ana@example.com"],
  ] as const)("a API recebe %s (%s) como %s", (text, type, expected) => {
    expect(normalizePixKey(text, type)).toBe(expected);
  });

  it.each([
    [AMBIGUOUS_KEY, "phone", "(81) 90000-1284"],
    ["+5581900001284", "phone", "(81) 90000-1284"],
    [AMBIGUOUS_KEY, "cpf", "819.000.012-84"],
    ["12abc34501de35", "cnpj", "12.ABC.345/01DE-35"],
    [RANDOM_KEY, "random", RANDOM_KEY],
    ["123", "cpf", "123"],
  ] as const)("a tela mostra %s (%s) como %s", (text, type, expected) => {
    expect(formatPixKey(text, type)).toBe(expected);
  });
});
