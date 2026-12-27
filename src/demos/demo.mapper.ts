import { formatCurrency } from "@/lib/format-br";

import type { IFormatRow, ITextRowsInput } from "./demo.interface";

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

export const toCurrencyRow = (
  description: string,
  value: number,
): IFormatRow => ({
  description,
  input: String(value),
  output: formatCurrency(value),
  isValid: null,
});
