import { createStatusBadge } from "@/components/status-badge/status-badge";
import type { IStatusOption } from "@/components/status-badge/status-badge.interface";

import type { IDemoDelivery } from "./data-table.demo.interface";

export const ORDER_STATUS = {
  paid: { label: "Pago", tone: "success" },
  pending: { label: "Pendente", tone: "warning" },
  canceled: { label: "Cancelado", tone: "danger" },
} satisfies Record<string, IStatusOption>;
export const OrderStatusBadge = createStatusBadge(ORDER_STATUS);

export const DEMO_ORDER_COUNT = 135;
export const DEMO_PAGE_SIZE = 10;
export const FIRST_ORDER_NUMBER = 1001;
export const FIRST_NAMES = [
  "Zélia",
  "Ágata",
  "Bruno",
  "Érica",
  "Caio",
  "Íris",
  "Davi",
];
export const LAST_NAMES = ["Exemplo", "Modelo", "Amostra", "Teste", "Fictício"];
export const DAYS_IN_CYCLE = 28;
export const MONTHS_IN_CYCLE = 12;
export const PRICE_STEP = 137.35;
export const PRICE_CYCLE = 97;
export const RETRY_DELAY_MS = 500;

export const DELIVERIES: IDemoDelivery[] = [
  { code: "ENT-1", driver: null, balance: 20 },
  { code: "ENT-2", driver: null, balance: null },
  { code: "ENT-3", driver: null, balance: -5 },
  { code: "ENT-4", driver: null },
  { code: "ENT-5", driver: null, balance: 100 },
  { code: "ENT-6", driver: null, balance: -50 },
  { code: "ENT-7", driver: null, balance: 0 },
  { code: "ENT-8", driver: null, balance: null },
  { code: "ENT-9", driver: null, balance: 3 },
  { code: "ENT-10", driver: null, balance: 40 },
  { code: "ENT-11", driver: "Zélia", balance: 7 },
  { code: "ENT-12", driver: "bruno", balance: 8 },
  { code: "ENT-13", driver: "Ágata", balance: 9 },
  { code: "ENT-14", driver: "Érica", balance: 10 },
];
