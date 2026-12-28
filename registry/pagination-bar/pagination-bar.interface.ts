import type { ReactNode } from "react";

export interface IPaginationValue {
  // Começa em 1.
  page: number;
  pageSize: number;
}

export interface IPaginationTotal extends IPaginationValue {
  total: number;
}

// ui-registry: pagination-bar v0.3.0
export interface IPaginationBarProps extends IPaginationTotal {
  onChange: (value: IPaginationValue) => void;
  pageSizeOptions?: number[];
  // O total ainda é o da busca anterior: a página pedida não é corrigida por ele.
  isPending?: boolean;
  // A página pedida falhou: o total é o último conhecido, e também não a corrige.
  isError?: boolean;
}

export interface IPageRange {
  first: number;
  last: number;
}

export interface IPageButtonProps {
  label: string;
  isDisabled: boolean;
  onClick: () => void;
  children: ReactNode;
}
