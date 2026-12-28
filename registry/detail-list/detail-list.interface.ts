import type { ReactNode } from "react";

// ui-registry: detail-list v0.5.0
export interface IDetailItem<TValue extends ReactNode = ReactNode> {
  label: string;
  value: TValue;
  // Só é chamado com valor: vazio já foi tratado.
  format?: (value: NonNullable<TValue>) => ReactNode;
}

// Cada item com o tipo do próprio valor: format recebe number quando value é number.
export type DetailItems<TValues extends readonly ReactNode[]> = {
  [TIndex in keyof TValues]: IDetailItem<TValues[TIndex]>;
};

export interface IDetailListProps<TValues extends readonly ReactNode[]> {
  items: readonly [...DetailItems<TValues>];
  columns?: 1 | 2 | 3;
  emptyText?: string;
}
