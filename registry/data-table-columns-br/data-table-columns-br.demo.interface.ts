import type { SALE_STATUS } from "./data-table-columns-br.demo.constant";

export type SaleStatus = keyof typeof SALE_STATUS;

export interface IDemoCustomer {
  name: string;
  document: string | null;
}

export interface IDemoSale {
  id: string;
  code: string;
  customer: IDemoCustomer | null;
  phone: string | null;
  quantity: number;
  // Em reais.
  total: number;
  // Em centavos.
  feeCents: number | null;
  dueDay: string | null;
  createdAt: string;
  // O front pode ainda não conhecer o status que a API criou.
  status: SaleStatus | (string & {}) | null;
}
