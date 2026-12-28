import type { FieldPathByValue, FieldValues } from "react-hook-form";

import type { IFormDateFieldProps } from "@/components/form/form-date-field.interface";

// ui-registry: form-datetime-field v0.5.0
// Instante ISO em UTC, "" ou, enquanto a data ou a hora não existe, o texto digitado.
export type InstantValue = string | undefined;

export interface IFormDatetimeFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, InstantValue>,
  TTransformedValues,
> extends Omit<
  IFormDateFieldProps<TFieldValues, TName, TTransformedValues>,
  "max" | "min"
> {
  // Fuso do relógio que a pessoa lê e digita.
  timeZone?: string;
}
