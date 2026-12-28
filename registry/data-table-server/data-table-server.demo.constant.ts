import type { IOrderListState } from "./data-table-server.demo.interface";

export const FIRST_STATE: IOrderListState = {
  page: 1,
  pageSize: 10,
  sort: null,
  search: "",
  status: "",
};
export const FAILING_PAGE = 3;
export const REQUEST_DELAY_MS = 600;
