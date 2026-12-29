"use client";

// ui-registry: data-table-toolbar v0.6.0
import { Columns3Icon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { COLUMNS_TEXT } from "./data-table-toolbar.constant";
import type { IColumnsMenuProps } from "./data-table-toolbar.interface";
import {
  getVisibleColumns,
  toggleHiddenColumn,
} from "./data-table-toolbar.util";

export function ColumnsMenu({
  columns,
  hiddenColumnIds,
  onHiddenColumnIdsChange,
}: IColumnsMenuProps) {
  const visibleColumns = getVisibleColumns(columns, hiddenColumnIds);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="outline" size="sm">
          <Columns3Icon aria-hidden />
          {COLUMNS_TEXT}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {columns.map(({ id, label }) => {
          const isVisible = !hiddenColumnIds.includes(id);
          return (
            <DropdownMenuCheckboxItem
              key={id}
              checked={isVisible}
              // Esconder todas deixaria a tabela sem nada.
              disabled={isVisible && visibleColumns.length === 1}
              // O menu fica aberto, para escolher várias.
              onSelect={(event) => event.preventDefault()}
              onCheckedChange={() =>
                onHiddenColumnIdsChange(toggleHiddenColumn(hiddenColumnIds, id))
              }
            >
              {label}
            </DropdownMenuCheckboxItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
