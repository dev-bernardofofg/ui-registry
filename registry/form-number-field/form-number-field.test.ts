import { describe, expect, it } from "vitest";

import {
  formatNumber,
  parseNumber,
  stepNumber,
  toNumberEdit,
} from "@/components/form/form-number-field.util";

const INTEGER = { decimals: 0, allowsNegative: false };
const DECIMAL = { decimals: 2, allowsNegative: false };
const SIGNED = { decimals: 2, allowsNegative: true };

const type = (text: string, format = DECIMAL, previousText = "") =>
  toNumberEdit({ text, previousText, isWholeText: false, ...format });

describe("formatNumber", () => {
  it.each([
    [0, 0, "0"],
    [1250, 0, "1250"],
    [12.5, 2, "12,5"],
    [-4, 0, "-4"],
    [1.239, 2, "1,24"],
    [-0.4, 0, "0"],
    [-0.4, 1, "-0,4"],
  ])("%d com %d casas vira %j", (value, decimals, expected) => {
    expect(formatNumber(value, decimals)).toBe(expected);
  });

  it.each([null, undefined, Number.NaN])("devolve vazio para %s", (value) => {
    expect(formatNumber(value, 2)).toBe("");
  });
});

describe("digitação", () => {
  it("vazio é null, e não 0", () => {
    expect(type("")).toEqual({ value: null, text: "" });
  });

  it.each([
    ["0", 0, "0"],
    ["12,5", 12.5, "12,5"],
    ["12.5", 12.5, "12,5"],
    ["12,", 12, "12,"],
    [",5", 0.5, ",5"],
    [",", null, ","],
    ["007", 7, "007"],
  ])("%j guarda %s", (text, value, expected) => {
    expect(type(text)).toEqual({ value, text: expected });
  });

  it.each(["1a", "1,234", "1,2,3", "1,2.3", "-1", "1 2", "1e5"])(
    "recusa %j",
    (text) => {
      expect(type(text)).toBeNull();
    },
  );

  it.each(["1,", "1.", "1,5"])("sem casas decimais, recusa %j", (text) => {
    expect(type(text, INTEGER)).toBeNull();
  });

  it("aceita negativo só quando o campo permite", () => {
    expect(type("-", SIGNED)).toEqual({ value: null, text: "-" });
    expect(type("-4,5", SIGNED)).toEqual({ value: -4.5, text: "-4,5" });
    expect(type("-0", SIGNED)?.value).toBe(0);
  });

  it("deixa apagar um negativo que veio da API", () => {
    expect(type("-1", DECIMAL, "-12")).toEqual({ value: -1, text: "-1" });
  });

  it("recusa o 16º dígito", () => {
    expect(type("1".repeat(15))).not.toBeNull();
    expect(type("1".repeat(16))).toBeNull();
  });
});

describe("texto inteiro", () => {
  it.each([
    ["1234", 1234],
    ["1.234", 1234],
    ["1.234,56", 1234.56],
    ["1234.56", 1234.56],
    ["1,234.56", 1234.56],
    ["0.5", 0.5],
    ["12,5%", 12.5],
    ["12,5 %", 12.5],
  ])("lê %j", (text, expected) => {
    expect(parseNumber(text, DECIMAL)).toBe(expected);
  });

  it.each([
    [" 80 kg\n", "kg", 80],
    ["80KG", "kg", 80],
    ["25 °C", "°C", 25],
    ["12 m2", "m2", 12],
    ["12,5%", "kg", 12.5],
  ])("lê %j em campo com %s", (text, suffix, expected) => {
    expect(parseNumber(text, { ...DECIMAL, suffix })).toBe(expected);
  });

  it.each(["2 mil", "3 milhões", "1,5 mi", "10k", "80 kg"])(
    "não lê %j sem a palavra",
    (text) => {
      expect(parseNumber(text, DECIMAL)).toBeNull();
      expect(parseNumber(text, { ...DECIMAL, suffix: "dias" })).toBeNull();
    },
  );

  it.each(["", "abc", "-5", "1,234", "10\t20", "12/03/2026", "1".repeat(16)])(
    "ignora %j",
    (text) => {
      expect(parseNumber(text, DECIMAL)).toBeNull();
    },
  );

  it("não transforma 1,5 em 15 no campo sem casas decimais", () => {
    expect(parseNumber("1,5", INTEGER)).toBeNull();
  });

  it("vale para arraste e preenchimento automático", () => {
    const edit = { previousText: "", isWholeText: true, ...DECIMAL };
    expect(toNumberEdit({ ...edit, text: "1.234,50" })).toEqual({
      value: 1234.5,
      text: "1234,5",
    });
    expect(toNumberEdit({ ...edit, text: "abc" })).toBeNull();
  });
});

describe("setas", () => {
  it.each([
    [{ value: null, direction: 1, decimals: 0 }, 1],
    [{ value: null, direction: 1, decimals: 0, min: 5 }, 5],
    [{ value: 0, direction: -1, decimals: 0 }, 0],
    [{ value: 0, direction: -1, decimals: 0, min: -30 }, -1],
    [{ value: 10, direction: 1, decimals: 0, max: 10 }, 10],
    [{ value: 0.1, direction: 1, decimals: 2 }, 1.1],
    [{ value: 99, direction: 1, decimals: 0, max: 99.9 }, 99],
    [{ value: 1, direction: -1, decimals: 0, min: 0.1 }, 1],
    [{ value: 0, direction: 1, decimals: 2, max: 0.29 }, 0.29],
  ])("%j vira %d", (input, expected) => {
    expect(stepNumber(input)).toBe(expected);
  });
});
