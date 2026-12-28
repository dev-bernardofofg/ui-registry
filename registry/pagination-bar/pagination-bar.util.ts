import {
  COUNT_FORMATTER,
  DEFAULT_PAGE_SIZE,
  EMPTY_RANGE_TEXT,
  FIRST_PAGE,
} from "./pagination-bar.constant";
import type { IPageRange, IPaginationTotal } from "./pagination-bar.interface";

// ui-registry: pagination-bar v0.3.0
export function getLastPage({
  pageSize,
  total,
}: Omit<IPaginationTotal, "page">) {
  if (!(pageSize >= 1) || !(total >= 1)) return FIRST_PAGE;
  return Math.ceil(total / pageSize);
}

// Página que veio da URL pode ser NaN, 0, 2.5 ou texto convertido.
export function toPageNumber(page: number) {
  if (!Number.isFinite(page)) return FIRST_PAGE;
  return Math.max(FIRST_PAGE, Math.trunc(page));
}

// Tamanho que veio da URL pode ser NaN: vira a primeira opção.
export function toPageSize(pageSize: number, options: number[]) {
  if (Number.isFinite(pageSize) && pageSize >= 1) return Math.trunc(pageSize);
  const [firstOption = DEFAULT_PAGE_SIZE] = options;
  return firstOption;
}

export function clampPage({ page, pageSize, total }: IPaginationTotal) {
  return Math.min(toPageNumber(page), getLastPage({ pageSize, total }));
}

export function getPageRange(value: IPaginationTotal): IPageRange {
  const { pageSize, total } = value;
  if (!(total >= 1)) return { first: 0, last: 0 };
  const previousRows = (clampPage(value) - 1) * pageSize;
  return {
    first: previousRows + 1,
    last: Math.min(previousRows + pageSize, total),
  };
}

export function toRangeText(value: IPaginationTotal) {
  const { first, last } = getPageRange(value);
  if (last === 0) return EMPTY_RANGE_TEXT;
  return `Mostrando ${COUNT_FORMATTER.format(first)} a ${COUNT_FORMATTER.format(last)} de ${COUNT_FORMATTER.format(value.total)}`;
}

// O tamanho atual entra na lista: sem ele, o select ficaria em branco com ?tamanho=15 na URL.
export function toPageSizeOptions(options: number[], pageSize: number) {
  if (options.includes(pageSize) || !(pageSize >= 1)) return options;
  return [...options, pageSize].sort((a, b) => a - b);
}
