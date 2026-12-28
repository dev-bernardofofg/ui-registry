import type { IDemoUser } from "./permission-gate.demo.interface";

export const SESSION_DELAY_MS = 500;

export const SELLER: IDemoUser = { name: "Ana", role: "seller" };
export const MANAGER: IDemoUser = { name: "Caio", role: "manager" };

export const MENU_ITEMS = [
  { action: "order:read", label: "Pedidos" },
  { action: "report:read", label: "Relatórios" },
] as const;
