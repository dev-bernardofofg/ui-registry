import { ALL_VALUE } from "./data-table-toolbar.constant";
import type {
  IToolbarColumn,
  IToolbarFilter,
} from "./data-table-toolbar.interface";

// ui-registry: data-table-toolbar v0.6.0
export const toSelectValue = (value: string) => value || ALL_VALUE;

export function fromSelectValue(value: string) {
  if (value === ALL_VALUE) return "";
  return value;
}

export const hasActiveFilter = (search: string, filters: IToolbarFilter[]) =>
  search !== "" || filters.some(({ value }) => value !== "");

export function toggleHiddenColumn(hiddenColumnIds: string[], id: string) {
  if (!hiddenColumnIds.includes(id)) return [...hiddenColumnIds, id];
  return hiddenColumnIds.filter((hiddenId) => hiddenId !== id);
}

// A lista guardada pode ter coluna que não existe mais: ela não conta como escondida.
export const getVisibleColumns = (
  columns: IToolbarColumn[],
  hiddenColumnIds: string[],
) => columns.filter(({ id }) => !hiddenColumnIds.includes(id));
