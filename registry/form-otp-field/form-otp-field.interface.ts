import type { ReactNode } from "react";
import type { Control, FieldPathByValue, FieldValues } from "react-hook-form";

// ui-registry: form-otp-field v0.5.0
export interface IFormOtpFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, string | undefined>,
  TTransformedValues,
> {
  control: Control<TFieldValues, unknown, TTransformedValues>;
  name: TName;
  label: ReactNode;
  description?: ReactNode;
  // Quantidade de números do código.
  length?: number;
  // Quando a pessoa completa o código ou o troca inteiro: reset() e setValue() não chamam.
  onComplete?: (code: string) => void;
  disabled?: boolean;
}

export interface ICodeChange {
  code: string;
  nextCode: string;
  length: number;
}
