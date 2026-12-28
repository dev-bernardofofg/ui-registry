import { describe, expect, it } from "vitest";

import { toPastedText } from "@/components/form/form-date-field.util";
import { DATE_TIME_MASK } from "@/components/form/form-datetime-field.constant";
import {
  readInstantDay,
  replaceDay,
  toDateTimeText,
  toInstantValue,
} from "@/components/form/form-datetime-field.util";

const BR = "America/Sao_Paulo";
const MANAUS = "America/Manaus";

describe("texto colado", () => {
  it.each([
    ["2026-03-11T01:00Z", "2026-03-11T01:00:00.000Z"],
    ["2026-03-10T22:00:15-03:00", "2026-03-11T01:00:00.000Z"],
    ["10/03/2026 22:00", "2026-03-11T01:00:00.000Z"],
    ["10/03/2026 às 22h00", "2026-03-11T01:00:00.000Z"],
    ["2026-03-10 22:00", "2026-03-11T01:00:00.000Z"],
    ["2026-03-10T22:00", "2026-03-11T01:00:00.000Z"],
    ["9999-12-31T23:00-03:00", "9999-12-31T23:00-03:00"],
    ["2026-03-11 01:00 UTC", "2026-03-11 01:00 UTC"],
    ["10/03/2026 10:30 PM", "10/03/2026 10:30 PM"],
  ])("%j guarda %j", (text, expected) => {
    const pasted = toPastedText(text, DATE_TIME_MASK) || "";
    expect(toInstantValue(pasted, BR)).toBe(expected);
  });
});

describe("valor guardado", () => {
  it("é o instante em UTC, no fuso pedido", () => {
    expect(toInstantValue("10/03/2026 22:00", BR)).toBe(
      "2026-03-11T01:00:00.000Z",
    );
    expect(toInstantValue("10/03/2026 22:00", MANAUS)).toBe(
      "2026-03-11T02:00:00.000Z",
    );
  });

  it.each([
    "31/02/2026 10:00",
    "10/03/2026 24:00",
    "10/03/2026 10:60",
    "10/03/2026 1",
    "10/03/2026",
    "",
    // O horário de verão pulou de 00:00 para 01:00.
    "04/11/2018 00:30",
    // Em UTC, cairia no ano 10000.
    "31/12/9999 23:00",
  ])("%j fica como texto", (text) => {
    expect(toInstantValue(text, BR)).toBe(text);
  });
});

describe("texto do campo", () => {
  it("mostra a hora do fuso, com qualquer deslocamento", () => {
    expect(toDateTimeText("2026-03-11T01:00:00.000Z", BR)).toBe(
      "10/03/2026 22:00",
    );
    expect(toDateTimeText("2026-03-10T22:00:30-03:00", BR)).toBe(
      "10/03/2026 22:00",
    );
    expect(toDateTimeText("2026-03-11T01:00:00.000Z", MANAUS)).toBe(
      "10/03/2026 21:00",
    );
    expect(toDateTimeText("31/02/2026 10:00", BR)).toBe("31/02/2026 10:00");
    expect(toDateTimeText(undefined, BR)).toBe("");
  });

  it("marca no calendário o dia do fuso", () => {
    expect(readInstantDay("2026-03-11T01:00:00.000Z", BR)).toBe("2026-03-10");
    expect(readInstantDay("10/03", BR)).toBe("");
  });

  it("trocar o dia mantém a hora", () => {
    expect(replaceDay("10/03/2026 22:00", "2026-03-12")).toBe(
      "12/03/2026 22:00",
    );
    expect(replaceDay("", "2026-03-12")).toBe("12/03/2026");
    expect(replaceDay("10/0", "2026-03-12")).toBe("12/03/2026");
  });
});
