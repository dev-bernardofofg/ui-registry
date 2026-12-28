import { describe, expect, it } from "vitest";

import {
  toColumnVisibility,
  toTablePagination,
  toTableSorting,
} from "./data-table.mapper";
import {
  getTableStatus,
  toAriaSort,
  toNextSort,
  toSkeletonIds,
} from "./data-table.util";
import { compareValues } from "./data-table-sort.util";

describe("getTableStatus", () => {
  const idle = { isLoading: false, isError: false };

  it("só diz vazio depois de resposta com sucesso", () => {
    expect(getTableStatus({ ...idle, rowCount: 0 })).toBe("empty");
    expect(getTableStatus({ ...idle, rowCount: undefined })).toBe("loading");
    expect(getTableStatus({ ...idle, rowCount: 0, isError: true })).toBe(
      "error",
    );
    expect(getTableStatus({ ...idle, rowCount: 0, isLoading: true })).toBe(
      "loading",
    );
  });

  it("linha que já está na tela fica, com erro ou carregando", () => {
    expect(
      getTableStatus({ rowCount: 3, isLoading: true, isError: true }),
    ).toBe("rows");
  });

  it("tentar de novo depois da falha mostra carregando", () => {
    expect(
      getTableStatus({ rowCount: undefined, isLoading: true, isError: true }),
    ).toBe("loading");
  });
});

describe("ordem", () => {
  it("o clique alterna crescente, decrescente e sem ordem", () => {
    const ascending = toNextSort(null, "total");
    expect(ascending).toEqual({ id: "total", desc: false });
    const descending = toNextSort(ascending, "total");
    expect(descending).toEqual({ id: "total", desc: true });
    expect(toNextSort(descending, "total")).toBeNull();
    expect(toNextSort(descending, "code")).toEqual({ id: "code", desc: false });
  });

  it("aria-sort só na coluna ordenada", () => {
    expect(toAriaSort({ id: "a", desc: false }, "a")).toBe("ascending");
    expect(toAriaSort({ id: "a", desc: true }, "a")).toBe("descending");
    expect(toAriaSort({ id: "a", desc: true }, "b")).toBeUndefined();
    expect(toAriaSort(null, "a")).toBeUndefined();
  });

  it("texto em ordem do português, com número por valor e nulo como vazio", () => {
    const names = ["Zélia", "ágata", "Bruno", "PED-10", "PED-9", null];
    expect(names.sort(compareValues)).toEqual([
      null,
      "ágata",
      "Bruno",
      "PED-9",
      "PED-10",
      "Zélia",
    ]);
  });

  it("vazio, NaN e data inválida ficam na mesma ponta, antes do negativo", () => {
    const isEmpty = (value: unknown) => compareValues(value, null) === 0;
    // O sort do JavaScript já põe undefined no fim, sem chamar a comparação.
    const values = [20, Number.NaN, null, -5, 0, -50];
    const sorted = values.sort(compareValues);
    expect(sorted.slice(0, 2).every(isEmpty)).toBe(true);
    expect(sorted.slice(2)).toEqual([-50, -5, 0, 20]);
    expect(isEmpty(undefined)).toBe(true);
    expect(isEmpty("")).toBe(true);
    expect(isEmpty(new Date("x"))).toBe(true);
    expect(isEmpty(0)).toBe(false);
    expect(isEmpty(false)).toBe(false);
  });

  it("data e booleano por valor", () => {
    const [first, last] = [new Date(0), new Date(1)];
    expect(compareValues(first, last)).toBe(-1);
    expect(compareValues(last, first)).toBe(1);
    expect(compareValues(first, new Date(0))).toBe(0);
    expect(compareValues(false, true)).toBe(-1);
  });
});

describe("mapper", () => {
  it("a página 1 da tela é a 0 da tabela", () => {
    expect(toTablePagination({ page: 1, pageSize: 20 })).toEqual({
      pageIndex: 0,
      pageSize: 20,
    });
  });

  it("ordem e colunas escondidas", () => {
    expect(toTableSorting(null)).toEqual([]);
    expect(toTableSorting({ id: "a", desc: true })).toEqual([
      { id: "a", desc: true },
    ]);
    expect(toColumnVisibility(["a", "b"])).toEqual({ a: false, b: false });
  });
});

describe("toSkeletonIds", () => {
  it("segue o tamanho da página, até 10", () => {
    expect(toSkeletonIds(3)).toHaveLength(3);
    expect(toSkeletonIds(100)).toHaveLength(10);
    expect(toSkeletonIds(0)).toHaveLength(10);
  });
});
