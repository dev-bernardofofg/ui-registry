import {
  columnVisibilityFeature,
  createPaginatedRowModel,
  createSortedRowModel,
  metaHelper,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
} from "@tanstack/react-table";

import type { IDataTableColumnMeta } from "./data-table.interface";
import { compareRows } from "./data-table-sort.util";

// ui-registry: data-table v0.3.0
export const DATA_TABLE_FEATURES = tableFeatures({
  columnVisibilityFeature,
  rowPaginationFeature,
  rowSortingFeature,
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
  columnMeta: metaHelper<IDataTableColumnMeta>(),
});

// A biblioteca escolhe a ordem pelas 10 primeiras linhas: com elas vazias, "Ágata" iria para depois de "Zélia".
export const DEFAULT_COLUMN = {
  sortFn: compareRows,
  sortUndefined: false,
} as const;

export const MAX_SKELETON_ROWS = 10;
export const EMPTY_TEXT = "Nenhum registro encontrado.";
export const LOADING_TEXT = "Carregando";
export const LOAD_ERROR_TEXT = "Não foi possível carregar a lista.";
export const REFRESH_ERROR_TEXT =
  "Não foi possível atualizar. A lista pode estar desatualizada.";
export const RETRY_TEXT = "Tentar de novo";

export const TABLE_ROOT_SELECTOR = '[data-slot="data-table"]';
export const ROW_INTERACTIVE_SELECTOR =
  'a, button, input, select, textarea, label, summary, [role="checkbox"], [role="button"], [role="menuitem"]';

export const PIN_CLASSES = {
  start: "sticky start-0 z-10",
  end: "sticky end-0 z-10",
};
// Sem fundo opaco, as outras colunas aparecem por baixo da fixa.
export const PINNED_CELL_CLASS =
  "bg-background group-hover/row:bg-muted group-data-[state=selected]/row:bg-muted";

// Constante: um [] novo por render faria a tabela recalcular tudo.
export const EMPTY_ROWS: never[] = [];
