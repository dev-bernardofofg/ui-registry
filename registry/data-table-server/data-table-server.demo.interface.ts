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

export interface IFetchOrdersInput {
  state: IOrderListState;
  signal: AbortSignal;
  shouldFail: boolean;
}
