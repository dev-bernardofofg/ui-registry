import type { ComponentProps, ReactNode } from "react";
import type { Control, FieldPathByValue, FieldValues } from "react-hook-form";

import type { Input } from "@/components/ui/input";

// ui-registry: form-currency-field v0.3.0
// Em reais, não em centavos. Campo vazio é null.
export type CurrencyValue = number | null | undefined;

type InputProps = Omit<
  ComponentProps<typeof Input>,
  | "aria-describedby"
  | "aria-invalid"
  | "defaultValue"
  | "id"
  | "inputMode"
  | "name"
  | "onBlur"
  | "onChange"
  | "onCompositionEnd"
  | "onPaste"
  | "ref"
  | "type"
  | "value"
>;

export interface IFormCurrencyFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, CurrencyValue>,
  TTransformedValues,
> extends InputProps {
  control: Control<TFieldValues, unknown, TTransformedValues>;
  name: TName;
  label: ReactNode;
  description?: ReactNode;
}

export interface IInputDetails {
  data: string;
  inputType: string;
  isComposing: boolean;
}

export interface ICurrencyEditInput extends IInputDetails {
  text: string;
  caret: number;
  previousText: string;
  previousValue: CurrencyValue;
}

export interface ICurrencyEdit {
  value: CurrencyValue;
  text: string;
  caret: number;
}

export interface ICurrencyComposition {
  value: CurrencyValue;
  text: string;
}
