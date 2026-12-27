import { describe, expect, it } from "vitest";

import {
  parseCurrency,
  toCurrencyEdit,
} from "@/components/form/form-currency-field.util";
import { formatCurrency } from "@/lib/format-br";

import type { CurrencyValue } from "./form-currency-field.interface";

const NBSP = "\u00a0";
const CARET = "|";

const edit = (
  previousValue: CurrencyValue,
  textWithCaret: string,
  options: Partial<Parameters<typeof toCurrencyEdit>[0]> = {},
) =>
  toCurrencyEdit({
    text: textWithCaret.replace(CARET, ""),
    caret: textWithCaret.indexOf(CARET),
    data: "",
    inputType: "insertText",
    isComposing: false,
    previousText: formatCurrency(previousValue),
    previousValue,
    ...options,
  });

const BACKSPACE = { inputType: "deleteContentBackward" };
const DELETE = { inputType: "deleteContentForward" };

describe("parseCurrency", () => {
  it.each([
    ["1234", 1234],
    ["1.234", 1234],
    ["1.234.567", 1234567],
    ["1234.5", 1234.5],
    ["1234,5", 1234.5],
    ["1.234,56", 1234.56],
    ["1,234.56", 1234.56],
    ["R$ 1.234,56", 1234.56],
    [`R$${NBSP}1.234,56`, 1234.56],
    ["\t1.234,56\r\n", 1234.56],
    ["0,05", 0.05],
    ["0", 0],
    ["9999999999999,99", 9999999999999.99],
  ])("lê %j como %s reais", (text, expected) => {
    expect(parseCurrency(text)).toBe(expected);
  });

  it.each([
    "",
    "abc",
    "-12,50",
    "1,234",
    "0.125",
    "1.23.456",
    "12,345",
    "10\t20",
    "US$ 10",
    "10000000000000,00",
  ])("não adivinha o valor de %j", (text) => {
    expect(parseCurrency(text)).toBeNull();
  });
});

describe("digitação da moeda", () => {
  it("entra pela direita", () => {
    let value: CurrencyValue = null;
    let text = "";
    for (const digit of "12345") {
      const result = edit(value, `${text}${digit}${CARET}`, { data: digit });
      value = result.value;
      text = result.text;
    }
    expect(value).toBe(123.45);
    expect(text).toBe(`R$${NBSP}123,45`);
  });

  it("mantém o cursor ao inserir e apagar no meio", () => {
    expect(edit(1234.56, `R$${NBSP}1.29|34,56`)).toEqual({
      value: 12934.56,
      text: `R$${NBSP}12.934,56`,
      caret: `R$${NBSP}12.9`.length,
    });
    expect(edit(1234.56, `R$${NBSP}|.234,56`, BACKSPACE)).toEqual({
      value: 234.56,
      text: `R$${NBSP}234,56`,
      caret: `R$${NBSP}`.length,
    });
  });

  it("apaga o dígito vizinho quando a tecla só tiraria a pontuação", () => {
    expect(edit(1234.56, `R$${NBSP}1|234,56`, BACKSPACE).value).toBe(234.56);
    expect(edit(1234.56, `R$${NBSP}1|234,56`, DELETE).value).toBe(134.56);
  });

  it("não muda o valor ao apagar o R$ ou digitar letra", () => {
    expect(edit(1, `R|${NBSP}1,00`, BACKSPACE).value).toBe(1);
    expect(edit(1, `R$${NBSP}1,00a|`)).toMatchObject({
      value: 1,
      text: `R$${NBSP}1,00`,
    });
  });

  it("volta a null ao apagar até zero, mas aceita zero digitado", () => {
    expect(edit(0.01, `R$${NBSP}0,0|`, BACKSPACE)).toMatchObject({
      value: null,
      text: "",
    });
    expect(edit(12, "|", BACKSPACE).value).toBeNull();
    expect(edit(null, "0|").value).toBe(0);
  });

  it("ignora o 16º dígito", () => {
    const largest = 9999999999999.99;
    const text = formatCurrency(largest);
    expect(edit(largest, `${text}1|`).value).toBe(largest);
    expect(edit(999999999999.99, "999999999999991|").value).toBe(
      9999999999999.91,
    );
  });
});

describe("valor da API acima do limite", () => {
  it("pode ser apagado, mas não aumentado", () => {
    const large = 1e15;
    const text = formatCurrency(large);

    expect(edit(large, `${text.slice(0, -1)}|`, BACKSPACE).value).toBe(1e14);
    expect(edit(large, `${text}1|`).value).toBe(large);
  });
});

describe("valor que chega inteiro", () => {
  it.each([
    ["sugestão do teclado", { data: "1.234" }],
    ["arraste", { data: "1.234", inputType: "insertFromDrop" }],
  ])("%s substitui o campo", (_case, options) => {
    expect(edit(1, `R$${NBSP}1,001.234|`, options).value).toBe(1234);
  });

  it("preenchimento automático é lido em reais", () => {
    expect(edit(null, "1234.5|", { inputType: "" }).value).toBe(1234.5);
  });

  it("texto ilegível mantém o valor anterior", () => {
    expect(edit(1, `R$${NBSP}1,00abc|`, { data: "abc" }).value).toBe(1);
  });
});

describe("composição de texto", () => {
  // O teclado reenvia a composição inteira a cada tecla: 1, 12, 123.
  it("não repete dígito", () => {
    const composing = { isComposing: true, inputType: "insertCompositionText" };
    const steps: [string, string, number][] = [
      ["1|", "1", 0.01],
      ["12|", "12", 0.12],
      ["123|", "123", 1.23],
    ];
    let previousText = "";
    for (const [text, data, expected] of steps) {
      expect(edit(null, text, { ...composing, data, previousText }).value).toBe(
        expected,
      );
      previousText = data;
    }
  });

  it("volta a null ao apagar até zero", () => {
    expect(
      edit(0.01, `R$${NBSP}0,0|`, {
        isComposing: true,
        inputType: "insertCompositionText",
      }).value,
    ).toBeNull();
  });
});

it("reais vão e voltam de centavos sem perder valor", () => {
  for (let cents = 1; cents <= 100_000; cents++) {
    const { value } = edit(null, `${cents}|`);
    if (Math.round(Number(value) * 100) !== cents) {
      expect.fail(`${cents} centavos viraram ${value}`);
    }
  }
});
