import type { Client, IStatusOption } from "./crud-resource.demo.interface";

export const DEMO_DELAY_MS = 250;

export const INITIAL_CLIENTS: Client[] = [
  { id: 1, name: "Ana Souza", status: "active" },
  { id: 2, name: "Bia Lima", status: "blocked" },
];

export const STATUS_OPTIONS: IStatusOption[] = [
  { id: "all", label: "Todos", filters: {} },
  { id: "active", label: "Ativos", filters: { status: "active" } },
  { id: "blocked", label: "Bloqueados", filters: { status: "blocked" } },
];
