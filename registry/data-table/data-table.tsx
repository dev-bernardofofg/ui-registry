"use client";

// ui-registry: data-table v0.6.1
import type { RowData } from "@tanstack/react-table";
import { useState } from "react";

import { PaginationBar } from "@/components/pagination-bar/pagination-bar";
import { FIRST_PAGE } from "@/components/pagination-bar/pagination-bar.constant";
import { clampPage } from "@/components/pagination-bar/pagination-bar.util";

import type { IDataTableProps, IDataTableSort } from "./data-table.interface";
import { DataTableView } from "./data-table-view";

export function DataTable<TData extends RowData>({
  data,
  pageSize: initialPageSize,
  pageResetKey = "",
  ...viewProps
}: IDataTableProps<TData>) {
  const total = data?.length || 0;
  const [sort, setSort] = useState<IDataTableSort | null>(null);
  const [page, setPage] = useState(FIRST_PAGE);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [lastResetKey, setLastResetKey] = useState(pageResetKey);

  if (lastResetKey !== pageResetKey) {
    setLastResetKey(pageResetKey);
    setPage(FIRST_PAGE);
  }

  // Excluir a última linha da última página não pode deixar a tela vazia.
  const currentPage = clampPage({ page, pageSize: pageSize || total, total });

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <DataTableView
        {...viewProps}
        data={data}
        sort={sort}
        onSortChange={(nextSort) => {
          setSort(nextSort);
          setPage(FIRST_PAGE);
        }}
        pagination={{ page: currentPage, pageSize: pageSize || total }}
      />
      {pageSize !== undefined && total > 0 && (
        <PaginationBar
          page={currentPage}
          pageSize={pageSize}
          total={total}
          onChange={(value) => {
            setPage(value.page);
            setPageSize(value.pageSize);
          }}
        />
      )}
    </div>
  );
}
