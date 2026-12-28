import type { ReactNode } from "react";
import type { Control, FieldPathByValue, FieldValues } from "react-hook-form";

// ui-registry: form-radio-group-field v0.4.0
export type RadioGroupVariant = "list" | "card";

export interface IFormRadioOption {
  label: ReactNode;
  // "" é reservado para "nada escolhido".
  value: string;
  description?: ReactNode;
  disabled?: boolean;
}

export interface IFormRadioGroupFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, string | undefined>,
  TTransformedValues,
> {
  control: Control<TFieldValues, unknown, TTransformedValues>;
  name: TName;
  label: ReactNode;
  options: readonly IFormRadioOption[];
  description?: ReactNode;
  // No "card", o cartão inteiro escolhe a opção.
  variant?: RadioGroupVariant;
  disabled?: boolean;
  // Vai no RadioGroup, que é um grid: "sm:grid-cols-2" põe lado a lado.
  className?: string;
}

export interface IFormRadioOptionProps {
  id: string;
  option: IFormRadioOption;
  variant: RadioGroupVariant;
  isInvalid: boolean;
  isDisabled: boolean;
}
