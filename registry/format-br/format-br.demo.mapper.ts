import { formatCurrency } from "@/lib/format-br";

import type { IFormatRow, ITextRowsInput } from "./format-br.demo.interface";

export const toTextRows = ({
  format,
  validate,
  valuesByDescription,
}: ITextRowsInput): IFormatRow[] =>
  Object.entries(valuesByDescription).map(([description, value]) => ({
    description,
    input: JSON.stringify(value),
    output: format(value),
    isValid: validate(value),
  }));

export const toMaskRow = (
  description: string,
  value: string,
  mask: (value: string) => string,
): IFormatRow => ({
  description,
  input: JSON.stringify(value),
  output: mask(value),
  isValid: null,
});

export const toCurrencyRow = (
  description: string,
  value: number,
): IFormatRow => ({
  description,
  input: String(value),
  output: formatCurrency(value),
  isValid: null,
});
