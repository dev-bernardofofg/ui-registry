import type { ComponentProps, ReactNode } from "react";

import type { SheetContent } from "@/components/ui/sheet";

// ui-registry: filter-panel v0.6.1
export type SheetContentProps = ComponentProps<typeof SheetContent>;

// Campo opcional também entra, com undefined: fora de defaults, ele não contaria e Limpar o deixaria na URL.
export type FilterDefaults<TFilters extends object> = TFilters & {
  [TKey in keyof TFilters]-?: unknown;
};

export interface IFilterDraft<TFilters extends object> {
  draft: TFilters;
  update: (patch: Partial<TFilters>) => void;
}

export interface IFilterPanelProps<TFilters extends object> {
  // O que está aplicado. Pode ser o search inteiro: só contam os campos de defaults.
  value: NoInfer<TFilters>;
  // O valor de cada campo do painel quando não há filtro.
  defaults: FilterDefaults<TFilters>;
  onApply: (filters: TFilters) => void;
  children: (state: IFilterDraft<TFilters>) => ReactNode;
  title?: string;
  description?: string;
  className?: string;
}
