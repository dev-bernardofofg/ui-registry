import { EMPTY_TEXTS } from "./filter-panel.constant";
import type { FilterDefaults } from "./filter-panel.interface";

// ui-registry: filter-panel v0.6.0
// "", null, [] e { from: "", to: "" } querem dizer a mesma coisa: sem filtro.
function toComparable(_key: string, value: unknown) {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return EMPTY_TEXTS.includes(JSON.stringify(value)) ? undefined : value;
  }
  const entries = Object.entries(value)
    .filter(([, entry]) => !EMPTY_TEXTS.includes(JSON.stringify(entry)))
    .sort(([key], [otherKey]) => key.localeCompare(otherKey));
  return entries.length > 0 ? Object.fromEntries(entries) : undefined;
}

export const toText = (value: unknown) => JSON.stringify(value, toComparable);

const readKeys = <TFilters extends object>(filters: TFilters) =>
  Object.keys(filters) as (keyof TFilters)[];

export function countActiveFilters<TFilters extends object>(
  value: NoInfer<TFilters>,
  defaults: FilterDefaults<TFilters>,
) {
  return readKeys<TFilters>(defaults).filter(
    (key) => toText(value[key]) !== toText(defaults[key]),
  ).length;
}

// value costuma ser o search inteiro. Devolver a página de agora em onApply impediria a volta à página 1.
export function pickFilters<TFilters extends object>(
  value: NoInfer<TFilters>,
  defaults: FilterDefaults<TFilters>,
) {
  const filters: TFilters = { ...defaults };
  for (const key of readKeys<TFilters>(defaults)) filters[key] = value[key];
  return filters;
}

export function toActiveText(count: number) {
  if (count === 1) return "1 ativo";
  return `${count} ativos`;
}
