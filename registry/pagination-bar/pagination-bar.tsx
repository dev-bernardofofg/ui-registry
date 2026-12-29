"use client";

// ui-registry: pagination-bar v0.6.0
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from "lucide-react";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  COUNT_FORMATTER,
  FIRST_PAGE,
  PAGE_SIZE_LABEL,
  PAGE_SIZE_OPTIONS,
} from "./pagination-bar.constant";
import type {
  IPageButtonProps,
  IPaginationBarProps,
} from "./pagination-bar.interface";
import {
  clampPage,
  getLastPage,
  toPageNumber,
  toPageSize,
  toPageSizeOptions,
  toRangeText,
} from "./pagination-bar.util";

function PageButton({
  label,
  isDisabled,
  onClick,
  children,
}: IPageButtonProps) {
  return (
    // aria-disabled, e não disabled: ao chegar na última página, o botão perderia o foco para o body.
    <Button
      type="button"
      variant="outline"
      size="icon"
      aria-label={label}
      aria-disabled={isDisabled}
      className="size-8 aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
      onClick={() => {
        if (!isDisabled) onClick();
      }}
    >
      {children}
    </Button>
  );
}

export function PaginationBar({
  page,
  pageSize: givenPageSize,
  total,
  onChange,
  pageSizeOptions = PAGE_SIZE_OPTIONS,
  isPending = false,
  isError = false,
}: IPaginationBarProps) {
  const pageSize = toPageSize(givenPageSize, pageSizeOptions);
  const isTotalOld = isPending || isError;
  const currentPage = isTotalOld
    ? toPageNumber(page)
    : clampPage({ page, pageSize, total });
  const lastPage = Math.max(getLastPage({ pageSize, total }), currentPage);
  const isFirstPage = currentPage === FIRST_PAGE;
  const isLastPage = currentPage === lastPage;
  const pageText = `Página ${COUNT_FORMATTER.format(currentPage)}`;

  let statusText = toRangeText({ page, pageSize, total });
  if (isError) statusText = `${pageText} não carregou`;
  if (isPending) statusText = `Carregando ${pageText.toLowerCase()}`;

  // Função nova a cada render do pai não pode repetir o aviso: sem o Compiler, isso viraria laço.
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  });

  // Quem busca os dados precisa saber da correção: sem ela, a API responderia vazio à página 99.
  // Sem o replace, o Voltar cairia na página errada, que se corrigiria de novo.
  useEffect(() => {
    if (currentPage === page && pageSize === givenPageSize) return;
    onChangeRef.current({ page: currentPage, pageSize }, { replace: true });
  }, [currentPage, page, pageSize, givenPageSize]);

  const goTo = (nextPage: number) =>
    onChange({ page: nextPage, pageSize }, { replace: false });

  return (
    <nav
      aria-label="Paginação"
      className="flex min-w-0 flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm"
    >
      <p role="status" className="text-muted-foreground tabular-nums">
        {statusText}
      </p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex items-center gap-2">
          <span aria-hidden className="text-muted-foreground">
            {PAGE_SIZE_LABEL}
          </span>
          <Select
            value={String(pageSize)}
            onValueChange={(value) =>
              onChange(
                { page: FIRST_PAGE, pageSize: Number(value) },
                { replace: true },
              )
            }
          >
            <SelectTrigger size="sm" aria-label={PAGE_SIZE_LABEL}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {toPageSizeOptions(pageSizeOptions, pageSize).map((option) => (
                <SelectItem key={option} value={String(option)}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-1">
          <PageButton
            label="Primeira página"
            isDisabled={isFirstPage}
            onClick={() => goTo(FIRST_PAGE)}
          >
            <ChevronsLeftIcon aria-hidden />
          </PageButton>
          <PageButton
            label="Página anterior"
            isDisabled={isFirstPage}
            onClick={() => goTo(currentPage - 1)}
          >
            <ChevronLeftIcon aria-hidden />
          </PageButton>
          <span className="px-2 tabular-nums">
            {pageText} de {COUNT_FORMATTER.format(lastPage)}
          </span>
          <PageButton
            label="Próxima página"
            isDisabled={isLastPage}
            onClick={() => goTo(currentPage + 1)}
          >
            <ChevronRightIcon aria-hidden />
          </PageButton>
          <PageButton
            label="Última página"
            isDisabled={isLastPage}
            onClick={() => goTo(lastPage)}
          >
            <ChevronsRightIcon aria-hidden />
          </PageButton>
        </div>
      </div>
    </nav>
  );
}
