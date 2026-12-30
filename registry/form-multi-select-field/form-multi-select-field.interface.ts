import type { ReactNode } from "react";
import type { Control, FieldPathByValue, FieldValues } from "react-hook-form";

import type { IFormComboboxOption } from "@/components/form/form-combobox-field.interface";

// ui-registry: form-multi-select-field v0.6.1
export interface IFormMultiSelectFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, string[] | undefined>,
  TTransformedValues,
> {
  control: Control<TFieldValues, unknown, TTransformedValues>;
  name: TName;
  label: ReactNode;
  options: readonly IFormComboboxOption[];
  // Ao chegar no limite, a lista só deixa desmarcar. Repita no schema.
  max?: number;
  description?: ReactNode;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  // Vai no botão que abre a lista.
  className?: string;
}

export interface IToggleValueInput {
  options: readonly IFormComboboxOption[];
  value: readonly string[];
  initialValue: unknown;
  option: string;
}

export interface IFieldMessage {
  message: string;
}
