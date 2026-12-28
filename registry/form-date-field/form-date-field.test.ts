import { describe, expect, it } from "vitest";

import { DATE_MASK } from "@/components/form/form-date-field.constant";
import {
  fromIsoStart,
  maskDigits,
  padTypedPart,
  readDay,
  toCalendarLimit,
  toDayText,
  toDayValue,
  toPastedText,
} from "@/components/form/form-date-field.util";

describe("valor guardado", () => {
  it.each([
    ["10/03/2026", "2026-03-10"],
    ["29/02/2024", "2024-02-29"],
    ["31/02/2026", "31/02/2026"],
    ["29/02/2026", "29/02/2026"],
    ["10/13/2026", "10/13/2026"],
    ["10/03/0202", "10/03/0202"],
    ["10/03", "10/03"],
    ["", ""],
  ])("%j guarda %j", (text, expected) => {
    expect(toDayValue(text)).toBe(expected);
  });

  it.each([
    ["2026-03-10", "10/03/2026"],
    ["31/02/2026", "31/02/2026"],
    ["", ""],
    [undefined, ""],
  ])("%j aparece como %j", (value, expected) => {
    expect(toDayText(value)).toBe(expected);
  });

  it("só data que existe vai para o calendário", () => {
    expect(readDay("2026-03-10")).toBe("2026-03-10");
    expect(readDay("31/02/2026")).toBe("");
    expect(toCalendarLimit("")).toBeUndefined();
    expect(toCalendarLimit("2026-03-10")?.getDate()).toBe(10);
  });
});

describe("digitação", () => {
  it.each([
    ["1", "1"],
    ["10", "10"],
    ["100", "10/0"],
    ["10032026", "10/03/2026"],
    ["10/03/2026", "10/03/2026"],
    ["10a", "10"],
    ["100320261", "10/03/20261"],
  ])("%j vira %j", (text, expected) => {
    expect(maskDigits(text, DATE_MASK)).toBe(expected);
  });

  it.each([
    ["1/", "01/"],
    ["10/3/", "10/03/"],
    ["10/3-", "10/03/"],
    ["10/", "10/"],
    ["10/0", "10/0"],
  ])("separador depois de um dígito só: %j vira %j", (text, expected) => {
    const { text: padded } = padTypedPart({ text, caret: text.length });
    expect(maskDigits(padded, DATE_MASK)).toBe(maskDigits(expected, DATE_MASK));
  });

  it("o cursor anda com o zero", () => {
    expect(padTypedPart({ text: "1/03/2026", caret: 2 })).toEqual({
      text: "0103/2026",
      caret: 2,
    });
  });
});

describe("texto inteiro", () => {
  it.each([
    ["10/03/2026", "10/03/2026"],
    ["1/3/2026", "01/03/2026"],
    [" 1.3.2026\n", "01/03/2026"],
    ["2026-03-10", "10/03/2026"],
    ["10/03/2026 22:00", "10/03/20262200"],
    ["10/03/2026 (terça-feira)", "10/03/2026"],
    ["Vencimento: 10/03/2026", "10/03/2026"],
    // Compacta: lida como dia, mês e ano, daria 20/12/1010.
    ["20121010", "10/10/2012"],
    ["20260310", "10/03/2026"],
  ])("colar %j dá %j", (text, expected) => {
    expect(toPastedText(text, DATE_MASK)).toBe(expected);
  });

  // Sem as letras, a hora de outro fuso ou da tarde pareceria a hora local.
  it.each([
    "2026-03-10T22:00:00Z",
    "2026-03-11 01:00 UTC",
    "2026-03-11 01:00 -03",
    "10/03/2026 10:30 PM",
    "Início: 10/03/2026 10:30 PM",
  ])("colar %j mantém o texto, para o campo acusar", (text) => {
    expect(toPastedText(`${text}\n`, DATE_MASK)).toBe(text);
  });

  it.each(["abc", "10/03", "10/03/26", "10032026"])(
    "%j entra como digitado",
    (text) => {
      expect(toPastedText(text, DATE_MASK)).toBeNull();
    },
  );

  it("preenchimento automático manda ISO", () => {
    expect(fromIsoStart("1990-05-20")).toBe("20/05/1990");
    expect(fromIsoStart("10/03/2026")).toBe("10/03/2026");
  });
});
