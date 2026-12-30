"use client";

// ui-registry: data-table v0.6.1
import { FlexRender, type RowData, useTable } from "@tanstack/react-table";
import { cn } from "cn";
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  DATA_TABLE_FEATURES,
  DEFAULT_COLUMN,
  EMPTY_ROWS,
  EMPTY_TEXT,
  LOAD_ERROR_TEXT,
  LOADING_TEXT,
  PIN_CLASSES,
  PINNED_CELL_CLASS,
  REFRESH_ERROR_TEXT,
  RETRY_TEXT,
  TABLE_ROOT_SELECTOR,
} from "./data-table.constant";
import type {
  IDataTableColumnMeta,
  IDataTableMessageProps,
  IDataTableViewProps,
  IRetryButtonProps,
} from "./data-table.interface";
import {
  toColumnVisibility,
  toTablePagination,
  toTableSorting,
} from "./data-table.mapper";
import {
  getTableStatus,
  isRowClick,
  toAriaSort,
  toNextSort,
  toSkeletonIds,
} from "./data-table.util";
import { checkColumnIdsInDevelopment } from "./data-table-column-id.util";
import { DataTableSelectionContext } from "./data-table-selection.context";

function RetryButton({ onRetry }: IRetryButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={({ currentTarget }) => {
        // O botão some quando a busca recomeça: sem isto, o foco cairia no body.
        currentTarget.closest<HTMLElement>(TABLE_ROOT_SELECTOR)?.focus();
        onRetry();
      }}
    >
      {RETRY_TEXT}
    </Button>
  );
}

function DataTableMessage({
  status,
  emptyText,
  onRetry,
}: IDataTableMessageProps) {
  if (status === "empty") {
    return (
      <p role="status" className="p-8 text-center text-muted-foreground">
        {emptyText}
      </p>
    );
  }
  return (
    <div className="flex flex-col items-center gap-3 p-8 text-center">
      <p role="alert" className="text-destructive">
        {LOAD_ERROR_TEXT}
      </p>
      {onRetry && <RetryButton onRetry={onRetry} />}
    </div>
  );
}

const toCellClass = ({ align, pin }: IDataTableColumnMeta = {}) =>
  cn(
    align === "end" && "text-end tabular-nums",
    pin && [PIN_CLASSES[pin], PINNED_CELL_CLASS],
  );

export function DataTableView<TData extends RowData>({
  columns,
  data,
  getRowId,
  caption,
  isLoading = false,
  isError = false,
  onRetry,
  emptyText = EMPTY_TEXT,
  onRowClick,
  hiddenColumnIds = EMPTY_ROWS,
  selectedIds,
  onSelectedIdsChange,
  isRowSelectable,
  sort,
  onSortChange,
  pagination,
  isServer = false,
  isStale = false,
}: IDataTableViewProps<TData>) {
  checkColumnIdsInDevelopment(columns);

  const table = useTable({
    features: DATA_TABLE_FEATURES,
    defaultColumn: DEFAULT_COLUMN,
    columns,
    data: data || EMPTY_ROWS,
    getRowId,
    state: {
      sorting: toTableSorting(sort),
      pagination: toTablePagination(pagination),
      columnVisibility: toColumnVisibility(hiddenColumnIds),
    },
    manualSorting: isServer,
    manualPagination: isServer,
    // A volta à página 1 é de quem guarda a página.
    autoResetPageIndex: false,
  });

  const { rows } = table.getRowModel();
  const status = getTableStatus({
    rowCount: data?.length,
    isLoading: isLoading || isStale,
    isError,
  });
  const selectedIdSet = new Set(selectedIds);
  // Lido da prop, e não de row.getIsSelected(): a linha é a mesma referência, e o Compiler a congelaria.
  const selection = selectedIds &&
    onSelectedIdsChange && {
      selectedIds,
      onSelectedIdsChange,
      selectablePageIds: rows
        .filter(({ original }) => !isRowSelectable || isRowSelectable(original))
        .map(({ id }) => id),
    };

  return (
    <DataTableSelectionContext value={selection || null}>
      <div
        data-slot="data-table"
        tabIndex={-1}
        className="flex min-w-0 flex-col gap-2 text-sm outline-none"
      >
        {isError && status === "rows" && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <p role="alert" className="text-destructive">
              {REFRESH_ERROR_TEXT}
            </p>
            {onRetry && <RetryButton onRetry={onRetry} />}
          </div>
        )}
        {status === "loading" && (
          <p role="status" className="sr-only">
            {LOADING_TEXT}
          </p>
        )}
        <div
          aria-busy={status === "loading" || isStale}
          className="overflow-hidden rounded-md border bg-background"
        >
          <Table>
            <TableCaption className="sr-only">{caption}</TableCaption>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow
                  key={headerGroup.id}
                  className="group/row hover:bg-muted"
                >
                  {headerGroup.headers.map((header) => {
                    const { column, isPlaceholder } = header;
                    const { meta } = column.columnDef;
                    // Em coluna agrupada, a célula vazia de cima é da mesma coluna.
                    const ariaSort = isPlaceholder
                      ? undefined
                      : toAriaSort(sort, column.id);
                    let SortIcon = ArrowUpDownIcon;
                    if (ariaSort === "ascending") SortIcon = ArrowUpIcon;
                    if (ariaSort === "descending") SortIcon = ArrowDownIcon;
                    const content = !isPlaceholder && (
                      <FlexRender header={header} />
                    );

                    return (
                      <TableHead
                        key={header.id}
                        colSpan={header.colSpan}
                        aria-sort={ariaSort}
                        className={toCellClass(meta)}
                      >
                        {!isPlaceholder && column.getCanSort() ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className={
                              meta?.align === "end"
                                ? "-me-2 px-2"
                                : "-ms-2 px-2"
                            }
                            onClick={() =>
                              onSortChange(toNextSort(sort, column.id))
                            }
                          >
                            {content}
                            <SortIcon
                              aria-hidden
                              className={cn(!ariaSort && "opacity-50")}
                            />
                          </Button>
                        ) : (
                          content
                        )}
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody
              className={cn("transition-opacity", isStale && "opacity-60")}
            >
              {status === "loading" &&
                toSkeletonIds(pagination.pageSize).map((id) => (
                  <TableRow key={id} aria-hidden>
                    {table.getVisibleLeafColumns().map((column) => (
                      <TableCell key={column.id}>
                        <Skeleton className="h-5 w-full min-w-8" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              {status === "rows" &&
                rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={selectedIdSet.has(row.id) ? "selected" : null}
                    className={cn(
                      "group/row hover:bg-muted",
                      onRowClick && "cursor-pointer",
                    )}
                    onClick={(event) => {
                      if (onRowClick && isRowClick(event)) {
                        onRowClick(row.original);
                      }
                    }}
                  >
                    {row.getVisibleCells().map((cell) => {
                      const { meta } = cell.column.columnDef;
                      return (
                        <TableCell key={cell.id} className={toCellClass(meta)}>
                          <FlexRender cell={cell} />
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
            </TableBody>
          </Table>
          {(status === "empty" || status === "error") && (
            <DataTableMessage
              status={status}
              emptyText={emptyText}
              onRetry={onRetry}
            />
          )}
        </div>
      </div>
    </DataTableSelectionContext>
  );
}
