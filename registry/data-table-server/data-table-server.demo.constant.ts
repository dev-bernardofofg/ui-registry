import type {
  DemoFault,
  IFaultOption,
  IOrderListState,
} from "./data-table-server.demo.interface";

export const FIRST_STATE: IOrderListState = {
  page: 1,
  pageSize: 10,
  sort: null,
  search: "",
  status: "",
};
export const FAILING_PAGE = 3;
export const REQUEST_DELAY_MS = 600;

export const NOT_FOUND_STATUS = 404;
export const NO_FAULT: DemoFault = "none";
export const FAULT_OPTIONS: IFaultOption[] = [
  { value: "none", label: "API normal" },
  { value: "offline", label: "API fora" },
  { value: "past-end", label: "404 depois da última página" },
  { value: "not-found", label: "404 em tudo" },
];
// 135 pedidos, 10 por página: a última é a 14.
export const LINK_PAGES = [15, 99];
