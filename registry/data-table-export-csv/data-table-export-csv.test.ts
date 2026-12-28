import { describe, expect, it } from "vitest";

import { toCsv, toCsvCell } from "./data-table-export-csv";

describe("toCsvCell", () => {
  it("número com vírgula decimal, inclusive negativo", () => {
    expect(toCsvCell(1234.5)).toBe("1234,5");
    expect(toCsvCell(-15.25)).toBe("-15,25");
    expect(toCsvCell(0)).toBe("0");
    expect(toCsvCell(Number.NaN)).toBe("");
  });

  it("vazio, sim e não", () => {
    expect(toCsvCell(null)).toBe("");
    expect(toCsvCell(undefined)).toBe("");
    expect(toCsvCell(true)).toBe("Sim");
    expect(toCsvCell(false)).toBe("Não");
  });

  it("aspas, ponto e vírgula e quebra de linha vão entre aspas", () => {
    expect(toCsvCell('Loja "Azul"')).toBe('"Loja ""Azul"""');
    expect(toCsvCell("a;b")).toBe('"a;b"');
    expect(toCsvCell("a\nb")).toBe('"a\nb"');
    expect(toCsvCell("a, b")).toBe("a, b");
  });

  it("texto que viraria fórmula ganha apóstrofo", () => {
    for (const text of [
      "=1+1",
      "+cmd",
      "@SUM(A1)",
      "-2+3",
      "-1+cmd|' /C calc'!A0",
      " =1+1",
      "\t=1+1",
      "+55 (11) 90000-0000",
    ]) {
      expect(toCsvCell(text)).toBe(`'${text}`);
    }
    expect(toCsvCell('=HYPERLINK("x";"y")')).toBe(`"'=HYPERLINK(""x"";""y"")"`);
  });

  it("valor negativo ou com sinal, já formatado, não é estragado", () => {
    for (const text of [
      "-15",
      "-1.234,56",
      "-R$\u00a01.234,56",
      "-R$ 10,00",
      "+5%",
      "-0,5 %",
    ]) {
      expect(toCsvCell(text)).toBe(text);
    }
  });
});

describe("traço e telefone", () => {
  it("o traço de sem valor fica como está", () => {
    expect(toCsvCell("-")).toBe("-");
  });

  it("telefone só com dígitos passa como número: o docs manda usar formatPhone", () => {
    expect(toCsvCell("+5511900000000")).toBe("+5511900000000");
  });
});

describe("toCsv", () => {
  it("cabeçalho, linhas com CRLF e colunas na ordem dada", () => {
    const csv = toCsv({
      rows: [
        { name: "Ágata", total: -10.5 },
        { name: "=2+2", total: 3 },
      ],
      columns: [
        { header: "Cliente", getValue: ({ name }) => name },
        { header: "Total; R$", getValue: ({ total }) => total },
      ],
    });
    expect(csv).toBe('Cliente;"Total; R$"\r\nÁgata;-10,5\r\n\'=2+2;3');
  });

  it("sem linhas, só o cabeçalho", () => {
    expect(
      toCsv({ rows: [], columns: [{ header: "A", getValue: () => "" }] }),
    ).toBe("A");
  });
});
