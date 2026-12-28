"use client";

// ui-registry: filter-panel v0.5.0
import { ListFilterIcon, XIcon } from "lucide-react";
import { type FormEvent, useCallback, useRef, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import {
  APPLY_TEXT,
  CLEAR_TEXT,
  CLOSE_TEXT,
  FILTERS_TITLE,
} from "./filter-panel.constant";
import type {
  IFilterPanelProps,
  SheetContentProps,
} from "./filter-panel.interface";
import {
  countActiveFilters,
  pickFilters,
  toActiveText,
  toText,
} from "./filter-panel.util";

export function FilterPanel<TFilters extends object>({
  value,
  defaults,
  onApply,
  children,
  title = FILTERS_TITLE,
  description,
  className,
}: IFilterPanelProps<TFilters>) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [openCount, setOpenCount] = useState(0);
  const applied = pickFilters(value, defaults);
  const appliedText = toText(applied);
  const [draft, setDraft] = useState(applied);
  const [lastAppliedText, setLastAppliedText] = useState(appliedText);
  const activeCount = countActiveFilters(value, defaults);
  const contentProps: SheetContentProps = {};
  // Com a chave presente e undefined, o Radix não avisa que falta a descrição.
  if (!description) contentProps["aria-describedby"] = undefined;

  // Voltar do navegador com o painel aberto: sem isto, Aplicar sem mexer em nada desfaria o Voltar.
  if (appliedText !== lastAppliedText) {
    setLastAppliedText(appliedText);
    if (toText(draft) === lastAppliedText) setDraft(applied);
  }

  const update = useCallback(
    (patch: Partial<TFilters>) =>
      setDraft((current) => ({ ...current, ...patch })),
    [],
  );

  const handleOpenChange = (nextIsOpen: boolean) => {
    // Ao abrir, e não ao fechar: reaberto durante a animação de saída, o painel ainda é o mesmo.
    if (nextIsOpen) {
      setDraft(applied);
      setOpenCount(openCount + 1);
    }
    setIsOpen(nextIsOpen);
  };

  // Durante a animação de saída, o Radix trata o clique no botão como clique fora, e fecharia o que acabou de abrir.
  const handlePointerDownOutside: SheetContentProps["onPointerDownOutside"] = (
    event,
  ) => {
    const { target } = event;
    if (target instanceof Node && triggerRef.current?.contains(target)) {
      event.preventDefault();
    }
  };

  const apply = (filters: TFilters) => {
    setIsOpen(false);
    onApply(filters);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    // O painel fica fora do formulário da tela no HTML, mas não no React: o envio subiria até ele.
    event.stopPropagation();
    apply(draft);
  };

  return (
    <Sheet open={isOpen} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>
        <Button
          ref={triggerRef}
          type="button"
          variant="outline"
          className={className}
        >
          <ListFilterIcon aria-hidden />
          {title}
          {activeCount > 0 && (
            <>
              <Badge variant="secondary" aria-hidden>
                {activeCount}
              </Badge>
              <span className="sr-only">{toActiveText(activeCount)}</span>
            </>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent
        // O fundo sai antes do painel. Reaberto nesse meio-tempo, ele voltaria por cima e cobriria os campos.
        key={openCount}
        {...contentProps}
        showCloseButton={false}
        onPointerDownOutside={handlePointerDownOutside}
        className="w-11/12 gap-0 sm:max-w-sm"
      >
        <SheetHeader className="pr-14">
          <SheetTitle>{title}</SheetTitle>
          {description && <SheetDescription>{description}</SheetDescription>}
        </SheetHeader>
        <form
          noValidate
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4">
            {children({ draft, update })}
          </div>
          <SheetFooter className="flex-row border-t">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => apply({ ...defaults })}
            >
              {CLEAR_TEXT}
            </Button>
            <Button type="submit" className="flex-1">
              {APPLY_TEXT}
            </Button>
          </SheetFooter>
        </form>
        <SheetClose asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute top-2 right-2"
          >
            <XIcon aria-hidden />
            <span className="sr-only">{CLOSE_TEXT}</span>
          </Button>
        </SheetClose>
      </SheetContent>
    </Sheet>
  );
}
