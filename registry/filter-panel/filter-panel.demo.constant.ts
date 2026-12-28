import type { FilterDefaults } from "@/components/filter-panel/filter-panel.interface";

import type {
  INoteFilters,
  IOrderFilters,
} from "./filter-panel.demo.interface";

export const INITIAL_URL = "?page=4&status=paid&city=Olinda&utm_source=email";

export const PREVIOUS_URL = "?status=late&utm_source=email";

export const DEFAULT_FILTERS: IOrderFilters = {
  status: "all",
  city: "",
  onlyGift: false,
  period: { from: "", to: "" },
};

export const DEFAULT_NOTE_FILTERS: FilterDefaults<INoteFilters> = {
  city: undefined,
};

export const STATUS_OPTIONS = [
  { value: "all", label: "Todos" },
  { value: "paid", label: "Pago" },
  { value: "late", label: "Atrasado" },
] as const;
