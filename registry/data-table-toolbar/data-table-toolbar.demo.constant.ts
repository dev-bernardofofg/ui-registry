import { createHiddenColumnsStorage } from "@/lib/hidden-columns-storage";

import { ORDER_STATUS } from "../data-table/data-table.demo.constant";
import type { IToolbarColumn } from "./data-table-toolbar.interface";

export const hiddenColumnsStorage = createHiddenColumnsStorage(
  "ui-registry:demo-orders:columns",
);
export const HIDEABLE_COLUMNS: IToolbarColumn[] = [
  { id: "customer", label: "Cliente" },
  { id: "status", label: "Situação" },
  { id: "createdAt", label: "Data" },
  { id: "total", label: "Total" },
];
export const STATUS_OPTIONS = Object.entries(ORDER_STATUS).map(
  ([value, { label }]) => ({ value, label }),
);
// Mais lenta que a espera da busca: a segunda sai antes de a primeira voltar.
export const SLOW_ROUTE_MS = 1200;
export const NO_FILTER = { search: "", status: "" };
