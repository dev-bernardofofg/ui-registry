import type { ORDER_STATUS } from "./data-table.demo.constant";

export type OrderStatus = keyof typeof ORDER_STATUS;

export interface IDemoDelivery {
  code: string;
  // Campo novo: as entregas mais recentes ainda não têm.
  driver: string | null;
  // Em reais. Negativo: a empresa deve ao entregador.
  balance?: number | null;
}

export interface IDemoOrder {
  id: string;
  code: string;
  customer: string;
  status: OrderStatus;
  // Em reais.
  total: number;
  createdAt: string;
}
