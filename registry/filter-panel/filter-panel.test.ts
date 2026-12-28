import { describe, expect, it } from "vitest";

import {
  countActiveFilters,
  pickFilters,
  toActiveText,
} from "@/components/filter-panel/filter-panel.util";

import type { FilterDefaults } from "@/components/filter-panel/filter-panel.interface";

import type {
  IFiltersCase,
  IOptionalFilters,
} from "./filter-panel.demo.interface";

const DEFAULTS: IFiltersCase = {
  status: "all",
  tags: [],
  late: false,
  period: { from: "", to: "" },
  city: undefined,
  min: null,
};

describe("countActiveFilters", () => {
  it.each<[string, Partial<IFiltersCase>, number]>([
    ["tudo no padrão", {}, 0],
    ["um campo", { status: "paid" }, 1],
    ["período conta um", { period: { from: "2026-03-01", to: "" } }, 1],
    ["período com as chaves trocadas", { period: { to: "", from: "" } }, 0],
    ["lista conta um", { tags: ["a", "b"] }, 1],
    ["zero é filtro", { min: 0 }, 1],
    ["texto vazio no lugar de undefined", { city: "" }, 0],
    ["três", { late: true, city: "Olinda", min: 10 }, 3],
  ])("%s", (_name, patch, expected) => {
    expect(countActiveFilters({ ...DEFAULTS, ...patch }, DEFAULTS)).toBe(
      expected,
    );
  });

  it("voltar um booleano ligado por padrão para falso conta", () => {
    expect(countActiveFilters({ open: false }, { open: true })).toBe(1);
  });

  it("campo fora de defaults não conta nem volta em onApply", () => {
    const search = { status: "paid", page: 4, q: "ana" };
    expect(countActiveFilters(search, { status: "all" })).toBe(1);
    expect(pickFilters(search, { status: "all" })).toEqual({ status: "paid" });
  });
});

it("campo opcional fora de defaults não compila, e com undefined conta e limpa", () => {
  // @ts-expect-error falta from: Limpar o deixaria na URL
  const incomplete: FilterDefaults<IOptionalFilters> = { status: "all" };
  expect(incomplete).not.toHaveProperty("from");

  const defaults: FilterDefaults<IOptionalFilters> = {
    status: "all",
    from: undefined,
  };
  const value: IOptionalFilters = { status: "paid", from: "2026-01-01" };
  expect(countActiveFilters(value, defaults)).toBe(2);
  expect(pickFilters(value, defaults)).toEqual(value);
});

it("toActiveText acerta o plural", () => {
  expect([1, 2].map(toActiveText)).toEqual(["1 ativo", "2 ativos"]);
});
