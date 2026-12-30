"use client";

// ui-registry: data-table-row-actions v0.6.1
import type { RowData } from "@tanstack/react-table";
import { MoreHorizontalIcon } from "lucide-react";
import { useRef } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type {
  IRowAction,
  IRowActionItemProps,
  IRowActionsMenuProps,
} from "./data-table-row-actions.interface";

function RowActionItem<TData extends RowData>({
  action,
  record,
  onChoose,
}: IRowActionItemProps<TData>) {
  const { label, icon: Icon, destructive } = action;
  const disabledReason = action.getDisabledReason?.(record);

  return (
    // aria-disabled, e não disabled: o Radix pula o item desabilitado, e quem usa teclado não leria o motivo.
    <DropdownMenuItem
      variant={destructive ? "destructive" : "default"}
      aria-disabled={Boolean(disabledReason)}
      className="max-w-64 aria-disabled:cursor-not-allowed"
      onSelect={(event) => {
        if (disabledReason) event.preventDefault();
        else onChoose(action);
      }}
    >
      {Icon && <Icon aria-hidden />}
      <span className="flex min-w-0 flex-col">
        <span className={disabledReason ? "opacity-50" : undefined}>
          {label}
        </span>
        {disabledReason && (
          <span className="text-xs text-muted-foreground">
            {disabledReason}
          </span>
        )}
      </span>
    </DropdownMenuItem>
  );
}

export function RowActionsMenu<TData extends RowData>({
  record,
  getRowLabel,
  actions,
}: IRowActionsMenuProps<TData>) {
  const hasChosenRef = useRef(false);
  const visibleActions = actions.filter(({ isHidden }) => !isHidden?.(record));
  if (visibleActions.length === 0) return null;

  // Durante a animação de saída, o item ainda aceita clique: o segundo de um clique duplo repetiria a ação.
  const handleChoose = ({ onSelect }: IRowAction<TData>) => {
    if (hasChosenRef.current) return;
    hasChosenRef.current = true;
    onSelect(record);
  };

  const handleOpenChange = (open: boolean) => {
    if (open) hasChosenRef.current = false;
  };

  return (
    <DropdownMenu onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8"
          aria-label={`Ações de ${getRowLabel(record)}`}
        >
          <MoreHorizontalIcon aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {visibleActions.map((action) => (
          <RowActionItem
            key={action.label}
            action={action}
            record={record}
            onChoose={handleChoose}
          />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
