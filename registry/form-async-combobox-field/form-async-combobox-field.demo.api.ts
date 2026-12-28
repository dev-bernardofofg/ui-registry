import type { IOptionSearch } from "@/components/form/form-async-combobox-field.interface";
import { filterOptions } from "@/components/form/form-combobox-field.util";
import { fakeRequest } from "@/demos/demo-api.util";

import {
  CUSTOMER_OPTIONS,
  PAGE_SIZE,
  REMOVED_CUSTOMERS,
  SEARCH_RESPONSE_DELAY_MS,
  SHORT_SEARCH_DELAY_MS,
} from "./form-async-combobox-field.demo.constant";

export function searchCustomers({ search, signal }: IOptionSearch) {
  let delayMs = SEARCH_RESPONSE_DELAY_MS;
  if (search.length === 1) delayMs = SHORT_SEARCH_DELAY_MS;
  return fakeRequest({
    data: filterOptions(CUSTOMER_OPTIONS, search).slice(0, PAGE_SIZE),
    delayMs,
    signal,
  });
}

// Só a primeira chamada falha.
export function createFailingSearch() {
  let hasFailed = false;
  return async (input: IOptionSearch) => {
    if (hasFailed) return searchCustomers(input);
    hasFailed = true;
    return fakeRequest({
      data: CUSTOMER_OPTIONS,
      delayMs: SEARCH_RESPONSE_DELAY_MS,
      error: new Error("Falha de exemplo"),
    });
  };
}

// Da segunda chamada em diante, os dois primeiros clientes não vêm mais.
export function createChangingSearch() {
  let isFirstCall = true;
  return async (input: IOptionSearch) => {
    const customers = await searchCustomers(input);
    if (!isFirstCall) return customers.slice(REMOVED_CUSTOMERS);
    isFirstCall = false;
    return customers;
  };
}
