import type { ReactNode } from "react";
import type {
  Control,
  FieldError,
  FieldPathByValue,
  FieldValues,
} from "react-hook-form";

import type {
  IDayRange,
  IPeriodFilterProps,
} from "@/components/period-filter/period-filter.interface";

// ui-registry: form-date-range-field v0.5.0
export type DayRangeValue = IDayRange | undefined;

export interface IFormDateRangeFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, DayRangeValue>,
  TTransformedValues,
> extends Omit<
  IPeriodFilterProps,
  | "aria-describedby"
  | "aria-invalid"
  | "aria-labelledby"
  | "id"
  | "label"
  | "name"
  | "onBlur"
  | "onChange"
  | "ref"
  | "value"
> {
  control: Control<TFieldValues, unknown, TTransformedValues>;
  name: TName;
  label: ReactNode;
  description?: ReactNode;
}

// Erro de z.object chega em from e to, e o message do campo fica vazio.
export interface IRangeError extends Partial<FieldError> {
  from?: FieldError;
  to?: FieldError;
}
