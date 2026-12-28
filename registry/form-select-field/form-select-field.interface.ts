import type { ReactNode } from "react";
import type { Control, FieldPathByValue, FieldValues } from "react-hook-form";

// ui-registry: form-select-field v0.5.0
export interface IFormSelectOption {
  label: string;
  // O Radix lança erro se um item tiver value "": vazio é reservado ao placeholder.
  value: string;
  disabled?: boolean;
}

export interface IFormSelectFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, string | undefined>,
  TTransformedValues,
> {
  control: Control<TFieldValues, unknown, TTransformedValues>;
  name: TName;
  label: ReactNode;
  options: readonly IFormSelectOption[];
  description?: ReactNode;
  placeholder?: string;
  disabled?: boolean;
  // Vai no SelectTrigger. Altura pede "data-[size=default]:h-10": "h-10" sozinho não muda nada.
  className?: string;
}
