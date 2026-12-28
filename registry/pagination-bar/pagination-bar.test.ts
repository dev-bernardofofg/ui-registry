import { describe, expect, it } from "vitest";

import {
  clampPage,
  getLastPage,
  getPageRange,
  toPageNumber,
  toPageSize,
  toPageSizeOptions,
  toRangeText,
} from "./pagination-bar.util";

describe("getLastPage", () => {
  it("arredonda para cima e nunca fica abaixo de 1", () => {
    expect(getLastPage({ pageSize: 10, total: 135 })).toBe(14);
    expect(getLastPage({ pageSize: 10, total: 130 })).toBe(13);
    expect(getLastPage({ pageSize: 10, total: 0 })).toBe(1);
  });

  it("tamanho ou total inválido não vira Infinity nem NaN", () => {
    for (const pageSize of [0, -5, Number.NaN]) {
      expect(getLastPage({ pageSize, total: 135 })).toBe(1);
    }
    expect(getLastPage({ pageSize: 10, total: Number.NaN })).toBe(1);
  });
});

describe("clampPage e toPageNumber", () => {
  it("corrige o que veio torto da URL", () => {
    const total = { pageSize: 10, total: 135 };
    expect(clampPage({ ...total, page: 99 })).toBe(14);
    expect(clampPage({ ...total, page: 0 })).toBe(1);
    expect(clampPage({ ...total, page: -3 })).toBe(1);
    expect(clampPage({ ...total, page: Number.NaN })).toBe(1);
    expect(clampPage({ ...total, page: 2.9 })).toBe(2);
    expect(toPageNumber(Infinity)).toBe(1);
  });
});

describe("toPageSize", () => {
  it("tamanho inválido vira a primeira opção", () => {
    for (const pageSize of [Number.NaN, 0, -5, 0.5, Infinity]) {
      expect(toPageSize(pageSize, [25, 50])).toBe(25);
    }
    expect(toPageSize(Number.NaN, [])).toBe(10);
    expect(toPageSize(15, [25, 50])).toBe(15);
    expect(toPageSize(20.7, [25, 50])).toBe(20);
  });
});

describe("faixa", () => {
  it("a última página mostra só o que sobra", () => {
    expect(getPageRange({ page: 2, pageSize: 20, total: 135 })).toEqual({
      first: 21,
      last: 40,
    });
    expect(getPageRange({ page: 7, pageSize: 20, total: 135 })).toEqual({
      first: 121,
      last: 135,
    });
  });

  it("texto em português, com ponto de milhar", () => {
    expect(toRangeText({ page: 2, pageSize: 20, total: 135 })).toBe(
      "Mostrando 21 a 40 de 135",
    );
    expect(toRangeText({ page: 12, pageSize: 100, total: 12500 })).toBe(
      "Mostrando 1.101 a 1.200 de 12.500",
    );
    expect(toRangeText({ page: 1, pageSize: 20, total: 0 })).toBe(
      "Nenhum resultado",
    );
  });
});

describe("toPageSizeOptions", () => {
  it("inclui o tamanho atual, em ordem, sem mudar a lista recebida", () => {
    const options = [10, 20];
    expect(toPageSizeOptions(options, 15)).toEqual([10, 15, 20]);
    expect(options).toEqual([10, 20]);
    expect(toPageSizeOptions(options, 20)).toEqual([10, 20]);
    expect(toPageSizeOptions(options, Number.NaN)).toEqual([10, 20]);
  });
});
