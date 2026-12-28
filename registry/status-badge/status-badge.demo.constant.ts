import { createStatusBadge } from "@/components/status-badge/status-badge";
import type { IStatusOption } from "@/components/status-badge/status-badge.interface";

import type { OrderStatus } from "./status-badge.demo.interface";

export const ORDER_STATUS = {
  draft: { label: "Rascunho", tone: "neutral" },
  processing: { label: "Em processamento", tone: "info" },
  paid: { label: "Pago", tone: "success" },
  overdue: { label: "Vencido", tone: "warning" },
  canceled: { label: "Cancelado", tone: "danger" },
} satisfies Record<OrderStatus, IStatusOption>;

export const OrderStatusBadge = createStatusBadge(ORDER_STATUS);

export const ORDER_STATUSES: OrderStatus[] = [
  "draft",
  "processing",
  "paid",
  "overdue",
  "canceled",
];
// O que a API manda sem o front saber.
export const NEW_API_STATUS = "CHARGEBACK_PENDING";
