"use client";

// ui-registry: data-table-toolbar v0.5.0
import { useState } from "react";

import { SearchInput } from "@/components/search-input/search-input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { ColumnsMenu } from "./columns-menu";
import {
  ALL_TEXT,
  ALL_VALUE,
  CLEAR_TEXT,
  NO_FILTERS,
} from "./data-table-toolbar.constant";
import type { IDataTableToolbarProps } from "./data-table-toolbar.interface";
import {
  fromSelectValue,
  hasActiveFilter,
  toSelectValue,
} from "./data-table-toolbar.util";

export function DataTableToolbar({
  search,
  onSearchChange,
  searchLabel,
  filters = NO_FILTERS,
  onClear,
  columns,
  hiddenColumnIds,
  onHiddenColumnIdsChange,
}: IDataTableToolbarProps) {
  // Muda a key da busca: sem isso, o texto que ainda não foi enviado sobreviveria à limpeza.
  const [clearCount, setClearCount] = useState(0);
  const isClean = !hasActiveFilter(search, filters);

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <SearchInput
        key={clearCount}
        value={search}
        onChange={onSearchChange}
        label={searchLabel}
        className="w-full sm:w-64"
      />
      {filters.map(({ label, value, options, onChange }) => (
        <Select
          key={label}
          value={toSelectValue(value)}
          onValueChange={(nextValue) => onChange(fromSelectValue(nextValue))}
        >
          <SelectTrigger size="sm" aria-label={label}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_VALUE}>
              {label}: {ALL_TEXT}
            </SelectItem>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ))}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        // aria-disabled, e não disabled nem escondido: depois de limpar, o foco continua no botão.
        aria-disabled={isClean}
        className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
        onClick={() => {
          if (isClean) return;
          setClearCount(clearCount + 1);
          onClear();
        }}
      >
        {CLEAR_TEXT}
      </Button>
      <div className="ms-auto">
        <ColumnsMenu
          columns={columns}
          hiddenColumnIds={hiddenColumnIds}
          onHiddenColumnIdsChange={onHiddenColumnIdsChange}
        />
      </div>
    </div>
  );
}
