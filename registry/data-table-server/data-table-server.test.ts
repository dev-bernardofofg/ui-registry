import { describe, expect, it } from "vitest";

import type { IOrderListState } from "./data-table-server.demo.interface";
import {
  patchTableState,
  toExistingPage,
  toFilterText,
  toTableSearch,
  toTableState,
} from "./data-table-server.util";

const state: IOrderListState = {
  page: 9,
  pageSize: 10,
  sort: { id: "total", desc: true },
  search: "ana",
  status: "",
};

describe("toFilterText", () => {
  it("só busca e filtro mudam o total conhecido", () => {
    const text = toFilterText(state);
    expect(toFilterText({ ...state, page: 1, pageSize: 50, sort: null })).toBe(
      text,
    );
    expect(toFilterText({ ...state, search: "bia" })).not.toBe(text);
    expect(toFilterText({ ...state, status: "paid" })).not.toBe(text);
  });
});

describe("patchTableState", () => {
  it("filtro, busca, ordem e tamanho voltam à página 1", () => {
    expect(patchTableState(state, { search: "bia" }).page).toBe(1);
    expect(patchTableState(state, { status: "paid" }).page).toBe(1);
    expect(patchTableState(state, { sort: null }).page).toBe(1);
    expect(patchTableState(state, { pageSize: 50 }).page).toBe(1);
  });

  it("filtro novo vence a página que veio junto", () => {
    expect(patchTableState(state, { search: "bia", page: 4 }).page).toBe(1);
  });

  it("só a página muda a página", () => {
    expect(patchTableState(state, { page: 3 })).toEqual({ ...state, page: 3 });
    expect(patchTableState(state, { page: 3, pageSize: 10 }).page).toBe(3);
  });

  it("o mesmo valor de novo não tira a pessoa da página", () => {
    expect(patchTableState(state, { search: "ana" }).page).toBe(9);
    expect(
      patchTableState(state, { sort: { id: "total", desc: true } }).page,
    ).toBe(9);
    expect(patchTableState(state, { status: "" }).page).toBe(9);
  });

  it("não muda o estado recebido", () => {
    patchTableState(state, { search: "bia" });
    expect(state.page).toBe(9);
  });
});

describe("estado na URL", () => {
  const search = {
    q: "ana",
    page: 2,
    pageSize: 20,
    sortBy: "total",
    isDesc: true,
  };

  it("a busca entra no estado: sem ela, o total da busca anterior voltaria", () => {
    const table = toTableState(search);
    expect(table).toEqual({
      q: "ana",
      page: 2,
      pageSize: 20,
      sort: { id: "total", desc: true },
    });
    expect(toFilterText(table)).not.toBe(
      toFilterText(toTableState({ ...search, q: "bia" })),
    );
    expect(toFilterText(table)).toBe(
      toFilterText(toTableState({ ...search, sortBy: "" })),
    );
  });

  it("a mudança da tabela não leva a busca de volta", () => {
    expect(toTableSearch(toTableState(search))).toEqual({
      page: 2,
      pageSize: 20,
      sortBy: "total",
      isDesc: true,
    });
    expect(toTableSearch({ page: 1, pageSize: 20, sort: null })).toEqual({
      page: 1,
      pageSize: 20,
      sortBy: "",
      isDesc: false,
    });
  });
});

it("página que falta volta uma, e a segunda seguida vai para a 1", () => {
  expect(toExistingPage(4, undefined)).toBe(3);
  expect(toExistingPage(98, 99)).toBe(1);
  expect(toExistingPage(4, 9)).toBe(3);
});
