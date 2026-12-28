import { TEXT_COLLATOR } from "@/components/data-table/data-table-sort.constant";
import { fakeRequest } from "@/demos/demo-api.util";

import type { IDemoOrder } from "../data-table/data-table.demo.interface";
import { createDemoOrders } from "../data-table/data-table.demo.util";
import {
  NOT_FOUND_STATUS,
  REQUEST_DELAY_MS,
} from "./data-table-server.demo.constant";
import type {
  IFetchFaultyInput,
  IFetchOrdersInput,
  IOrderListResponse,
  IOrderListState,
} from "./data-table-server.demo.interface";

function sortOrders(orders: IDemoOrder[], { sort }: IOrderListState) {
  if (!sort) return orders;
  const direction = sort.desc ? -1 : 1;
  const toText = (order: IDemoOrder) =>
    String(Object.entries(order).find(([key]) => key === sort.id)?.[1]);
  return [...orders].sort(
    (a, b) => direction * TEXT_COLLATOR.compare(toText(a), toText(b)),
  );
}

// Faz o papel da API: filtra, ordena e corta. A página chega começando em 1.
export function fetchDemoOrders({
  state,
  signal,
  shouldFail,
}: IFetchOrdersInput) {
  const found = createDemoOrders().filter(({ customer }) =>
    customer.toLowerCase().includes(state.search.toLowerCase()),
  );
  const start = (state.page - 1) * state.pageSize;
  const data: IOrderListResponse = {
    items: sortOrders(found, state).slice(start, start + state.pageSize),
    total: found.length,
  };
  if (!shouldFail) {
    return fakeRequest({ data, delayMs: REQUEST_DELAY_MS, signal });
  }
  return fakeRequest({
    data,
    delayMs: REQUEST_DELAY_MS,
    error: new Error("Falha de exemplo"),
    signal,
  });
}

export const readStatus = (error: unknown): unknown => Object(error).status;

export async function fetchFaultyOrders({
  state,
  signal,
  fault,
}: IFetchFaultyInput) {
  const shouldFail = fault === "offline";
  const page = await fetchDemoOrders({ state, signal, shouldFail });
  const isPastEnd = page.items.length === 0 && state.page > 1;
  if (fault === "not-found" || (fault === "past-end" && isPastEnd)) {
    throw Object.assign(new Error("404 de exemplo"), {
      status: NOT_FOUND_STATUS,
    });
  }
  return page;
}
