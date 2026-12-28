import type { IDemoOrder } from "../data-table/data-table.demo.interface";
import type { IServerTableState } from "./data-table-server.interface";

export interface IOrderListState extends IServerTableState {
  search: string;
  // "" é sem filtro.
  status: string;
}

export interface IOrderListResponse {
  items: IDemoOrder[];
  total: number;
}

export type DemoFault = "none" | "offline" | "past-end" | "not-found";

export interface IFaultOption {
  value: DemoFault;
  label: string;
}

export interface IFetchFaultyInput {
  state: IOrderListState;
  signal: AbortSignal;
  fault: DemoFault;
}

export interface IFetchOrdersInput {
  state: IOrderListState;
  signal: AbortSignal;
  shouldFail: boolean;
}
