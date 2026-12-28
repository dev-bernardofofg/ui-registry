import { describe, expect, it } from "vitest";

import { ALL_VALUE } from "./data-table-toolbar.constant";
import {
  fromSelectValue,
  getVisibleColumns,
  hasActiveFilter,
  toggleHiddenColumn,
  toSelectValue,
} from "./data-table-toolbar.util";

const toFilter = (value: string) => ({
  label: "Situação",
  value,
  options: [],
  onChange: () => {},
});

describe("filtro", () => {
  it("vazio vira um valor que o Select aceita, e volta", () => {
    expect(toSelectValue("")).toBe(ALL_VALUE);
    expect(fromSelectValue(ALL_VALUE)).toBe("");
    expect(fromSelectValue(toSelectValue("paid"))).toBe("paid");
  });

  it("há o que limpar com busca ou com filtro", () => {
    expect(hasActiveFilter("", [toFilter("")])).toBe(false);
    expect(hasActiveFilter("ana", [])).toBe(true);
    expect(hasActiveFilter("", [toFilter("paid")])).toBe(true);
  });
});

describe("colunas", () => {
  it("esconde e mostra", () => {
    expect(toggleHiddenColumn([], "total")).toEqual(["total"]);
    expect(toggleHiddenColumn(["total", "code"], "total")).toEqual(["code"]);
  });

  it("coluna guardada que não existe mais não conta", () => {
    const columns = [{ id: "code", label: "Pedido" }];
    expect(getVisibleColumns(columns, ["old", "gone"])).toEqual(columns);
  });
});
