import type { IDayRange } from "@/components/period-filter/period-filter.interface";

export interface IFiltersCase {
  status: string;
  tags: string[];
  late: boolean;
  period: IDayRange;
  city: string | undefined;
  min: number | null;
}

export interface INoteFilters {
  city?: string;
}

export interface IOptionalFilters {
  status: string;
  from?: string;
}

export interface IOrderFilters {
  status: "all" | "paid" | "late";
  city: string;
  onlyGift: boolean;
  period: IDayRange;
}
