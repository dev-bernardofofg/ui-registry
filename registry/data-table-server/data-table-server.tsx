"use client";

// ui-registry: data-table-server v0.6.1
import type { RowData } from "@tanstack/react-table";
import { useState } from "react";

import { DataTableView } from "@/components/data-table/data-table-view";
import { PaginationBar } from "@/components/pagination-bar/pagination-bar";
import { FIRST_PAGE } from "@/components/pagination-bar/pagination-bar.constant";
import type { IPaginationChangeOptions } from "@/components/pagination-bar/pagination-bar.interface";

import type {
  IDataTableServerProps,
  IKnownTotal,
  IServerTableState,
} from "./data-table-server.interface";
import { patchTableState, toFilterText } from "./data-table-server.util";
import { useMissingPage } from "./use-missing-page";

export function DataTableServer<
  TData extends RowData,
  TState extends IServerTableState,
>({
  rows,
  rowCount,
  state,
  onStateChange,
  isPlaceholderData = false,
  isPageNotFound = false,
  isError: hasQueryFailed = false,
  ...viewProps
}: IDataTableServerProps<TData, TState>) {
  // A página 1 não tem para onde voltar: ali, 404 é erro.
  const isMissing = isPageNotFound && state.page > FIRST_PAGE;
  const isError = hasQueryFailed && !isMissing;
  const filterText = toFilterText(state);
  const [known, setKnown] = useState<IKnownTotal>({
    filterText,
    total: rowCount,
  });
  const hasFailed = isError && rowCount === undefined;
  const isOtherSearch = filterText !== known.filterText;
  // Página que falhou vem sem total. Sem o último conhecido, a barra sumiria, e não daria para voltar.
  // Busca nova que falhou descarta o da anterior: diria quantas páginas a outra tem.
  const hasNewTotal =
    rowCount !== undefined &&
    !isPlaceholderData &&
    (isOtherSearch || rowCount !== known.total);
  if (hasNewTotal || (hasFailed && isOtherSearch)) {
    setKnown({ filterText, total: rowCount });
  }
  const total = rowCount === undefined ? known.total : rowCount;

  const change = (
    patch: Partial<IServerTableState>,
    options: IPaginationChangeOptions,
  ) => onStateChange(patchTableState(state, patch), options);

  useMissingPage({
    page: state.page,
    isPageNotFound: isMissing,
    hasLoaded: rowCount !== undefined && !isPlaceholderData && !isMissing,
    onChange: change,
  });

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <DataTableView
        {...viewProps}
        isServer
        isError={isError}
        isStale={isPlaceholderData || isMissing}
        data={rows}
        sort={state.sort}
        onSortChange={(sort) => change({ sort }, { replace: true })}
        pagination={{ page: state.page, pageSize: state.pageSize }}
      />
      {total !== undefined && (
        <PaginationBar
          page={state.page}
          pageSize={state.pageSize}
          total={total}
          // Total de outra busca não serve para corrigir a página.
          isPending={
            isPlaceholderData ||
            isMissing ||
            (rowCount === undefined && !hasFailed)
          }
          isError={hasFailed}
          onChange={change}
        />
      )}
    </div>
  );
}
