import { describe, expect, expectTypeOf, it } from "vitest";
import type { z } from "zod";

import {
  cep,
  cnpj,
  cpf,
  cpfOrCnpj,
  currency,
  optionalCep,
  optionalCnpj,
  optionalCpf,
  optionalCpfOrCnpj,
  optionalCurrency,
  optionalPhone,
  phone,
} from "@/lib/zod-br";

const readMessages = (schema: z.ZodType, value: unknown) =>
  schema.safeParse(value).error?.issues.map(({ message }) => message);

describe("texto obrigatório", () => {
  it.each([
    ["cpf", cpf(), "111.444.777-35", "11144477735"],
    ["cpf com espaço", cpf(), " 111.444.777-35 ", "11144477735"],
    ["cnpj", cnpj(), "12.345.678/0001-95", "12345678000195"],
    ["cnpj com letras", cnpj(), "12.abc.345/01de-35", "12ABC34501DE35"],
    ["cpfOrCnpj com CPF", cpfOrCnpj(), "111.444.777-35", "11144477735"],
    ["cpfOrCnpj com CNPJ", cpfOrCnpj(), "12.ABC.345/01DE-35", "12ABC34501DE35"],
    ["phone", phone(), "+55 (81) 90000-1234", "81900001234"],
    ["cep", cep(), "01310-100", "01310100"],
  ])("%s sai sem máscara", (_name, schema, value, expected) => {
    expect(schema.parse(value)).toBe(expected);
  });

  it.each([
    ["cpf", cpf(), "Informe o CPF", "CPF inválido", "111.444.777-00"],
    ["cpf com letra", cpf(), "Informe o CPF", "CPF inválido", "11144477735a"],
    ["cnpj", cnpj(), "Informe o CNPJ", "CNPJ inválido", "111.444.777-35"],
    [
      "cpfOrCnpj",
      cpfOrCnpj(),
      "Informe o CPF ou CNPJ",
      "CPF ou CNPJ inválido",
      "123",
    ],
    ["phone", phone(), "Informe o telefone", "Telefone inválido", "90000-1234"],
    ["cep", cep(), "Informe o CEP", "CEP inválido", "1310-100"],
  ])("%s dá uma mensagem só", (_name, schema, required, invalid, value) => {
    expect(readMessages(schema, "")).toEqual([required]);
    expect(readMessages(schema, "   ")).toEqual([required]);
    expect(readMessages(schema, undefined)).toEqual([required]);
    expect(readMessages(schema, value)).toEqual([invalid]);
  });

  it("troca a mensagem", () => {
    const schema = cpf({ message: "Informe o CPF do titular" });
    expect(readMessages(schema, "")).toEqual(["Informe o CPF do titular"]);
    expect(readMessages(schema, "1")).toEqual(["Informe o CPF do titular"]);
  });
});

describe("texto opcional", () => {
  it.each([
    ["cpf", optionalCpf(), "111.444.777-35", "11144477735", "CPF inválido"],
    [
      "cnpj",
      optionalCnpj(),
      "12.345.678/0001-95",
      "12345678000195",
      "CNPJ inválido",
    ],
    [
      "cpfOrCnpj",
      optionalCpfOrCnpj(),
      "111.444.777-35",
      "11144477735",
      "CPF ou CNPJ inválido",
    ],
    [
      "phone",
      optionalPhone(),
      "(81) 90000-1234",
      "81900001234",
      "Telefone inválido",
    ],
    ["cep", optionalCep(), "01310-100", "01310100", "CEP inválido"],
  ])("%s aceita vazio, e não aceita pela metade", (_name, ...row) => {
    const [schema, value, expected, message] = row;
    expect(schema.parse("")).toBe("");
    expect(schema.parse("  ")).toBe("");
    expect(schema.parse(value)).toBe(expected);
    expect(readMessages(schema, "12")).toEqual([message]);
  });
});

describe("moeda", () => {
  it("obrigatória recusa vazio e zero", () => {
    expect(currency().parse(8.29)).toBe(8.29);
    expect(readMessages(currency(), null)).toEqual(["Informe o valor"]);
    expect(readMessages(currency(), undefined)).toEqual(["Informe o valor"]);
    expect(readMessages(currency(), 0)).toEqual([
      "Informe um valor maior que zero",
    ]);
  });

  it("menos de um centavo não é valor: em centavos, daria zero", () => {
    expect(currency().parse(0.01)).toBe(0.01);
    expect(readMessages(currency(), 0.001)).toEqual([
      "Informe um valor maior que zero",
    ]);
    expect(readMessages(optionalCurrency(), 0.001)).toEqual([
      "Informe um valor maior que zero",
    ]);
  });

  it("opcional aceita null", () => {
    expect(optionalCurrency().parse(null)).toBeNull();
    expect(readMessages(optionalCurrency(), 0)).toEqual([
      "Informe um valor maior que zero",
    ]);
  });
});

it("os tipos combinam com os campos do registry", () => {
  expectTypeOf<z.input<ReturnType<typeof cpf>>>().toEqualTypeOf<string>();
  expectTypeOf<z.input<ReturnType<typeof currency>>>().toEqualTypeOf<
    number | null
  >();
  expectTypeOf(currency().parse(1)).toEqualTypeOf<number>();
  expectTypeOf(optionalCurrency().parse(1)).toEqualTypeOf<number | null>();
});
