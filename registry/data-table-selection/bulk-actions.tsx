"use client";

// ui-registry: data-table-selection v0.4.0
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

import { CLEAR_TEXT, PENDING_TEXT } from "./data-table-selection.constant";
import type {
  IBulkAction,
  IBulkActionsProps,
} from "./data-table-selection.interface";
import {
  runBulkAction,
  toCountText,
  toggleIds,
} from "./data-table-selection.util";

export function BulkActions({
  selectedIds,
  onSelectedIdsChange,
  actions,
}: IBulkActionsProps) {
  const [runningLabel, setRunningLabel] = useState("");
  const [errorText, setErrorText] = useState("");
  const isBlocked = selectedIds.length === 0 || runningLabel !== "";

  const handleRun = async ({ label, run }: IBulkAction) => {
    if (isBlocked) return;
    setErrorText("");
    setRunningLabel(label);
    // finally: o redirect() do Next.js para a mesma tela rejeita, e a barra continua montada.
    const { doneIds, text } = await runBulkAction(run, selectedIds).finally(
      () => setRunningLabel(""),
    );
    onSelectedIdsChange((ids) => toggleIds(ids, doneIds, false));
    setErrorText(text);
  };

  const handleClear = () => {
    if (isBlocked) return;
    setErrorText("");
    onSelectedIdsChange([]);
  };

  // Sempre na tela e com aria-disabled: se a barra sumisse ao limpar a seleção, o foco cairia no body.
  return (
    <div className="flex min-w-0 flex-col gap-2 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <p role="status" className="me-2 text-muted-foreground tabular-nums">
          {toCountText(selectedIds.length)}
        </p>
        {actions.map((action) => {
          const { label, icon: Icon, destructive } = action;
          return (
            <Button
              key={label}
              type="button"
              size="sm"
              variant={destructive ? "destructive" : "outline"}
              aria-disabled={isBlocked}
              className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
              onClick={() => handleRun(action)}
            >
              {runningLabel === label && <Spinner aria-label={PENDING_TEXT} />}
              {Icon && runningLabel !== label && <Icon aria-hidden />}
              {label}
            </Button>
          );
        })}
        <Button
          type="button"
          size="sm"
          variant="ghost"
          aria-disabled={isBlocked}
          className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
          onClick={handleClear}
        >
          {CLEAR_TEXT}
        </Button>
      </div>
      {errorText && (
        <p role="alert" className="text-destructive">
          {errorText}
        </p>
      )}
    </div>
  );
}
