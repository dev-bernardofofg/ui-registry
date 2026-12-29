export type SaleStatus = "paid" | "refunded";

export interface ITypedCustomer {
  name: string;
  document: string | null;
}

export interface ITypedSale {
  id: string;
  total: number;
  feeCents: number | null;
  discount?: number;
  quantity: number | undefined;
  noAmount: null;
  noText: undefined;
  status: SaleStatus;
  previousStatus?: SaleStatus | null;
  // z.enum([...]).or(z.string())
  openStatus: SaleStatus | (string & {});
  createdAt: string;
  paidAt: Date | null;
  phone?: string | null;
  isActive: boolean;
  tags: string[];
  customer: ITypedCustomer;
  address?: { city: string; document?: string } | null;
}
