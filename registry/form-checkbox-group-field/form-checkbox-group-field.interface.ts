import type { ReactNode } from "react";
import type { Control, FieldPathByValue, FieldValues } from "react-hook-form";

// ui-registry: form-checkbox-group-field v0.3.0
export interface IFormCheckboxOption {
  label: ReactNode;
  value: string;
  description?: ReactNode;
  disabled?: boolean;
}

export interface IFormCheckboxGroupFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, string[] | undefined>,
  TTransformedValues,
> {
  control: Control<TFieldValues, unknown, TTransformedValues>;
  name: TName;
  label: ReactNode;
  options: readonly IFormCheckboxOption[];
  description?: ReactNode;
  disabled?: boolean;
  // Vai no grupo de opções: "sm:grid sm:grid-cols-2" põe lado a lado.
  className?: string;
}

export interface IMissingOptionsInput {
  options: readonly IFormCheckboxOption[];
  value: readonly string[];
  initialValue: unknown;
}

export interface IToggleOptionInput {
  options: readonly IFormCheckboxOption[];
  value: readonly string[];
  initialValue: unknown;
  option: string;
  isChecked: boolean;
}

export interface IFieldMessage {
  message: string;
}
