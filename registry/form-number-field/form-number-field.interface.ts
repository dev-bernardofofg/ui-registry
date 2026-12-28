import type { ComponentProps, ReactNode } from "react";
import type { Control, FieldPathByValue, FieldValues } from "react-hook-form";

import type { Input } from "@/components/ui/input";

// ui-registry: form-number-field v0.5.0
// Campo vazio é null.
export type NumberValue = number | null | undefined;

type InputProps = Omit<
  ComponentProps<typeof Input>,
  | "aria-describedby"
  | "aria-invalid"
  | "defaultValue"
  | "id"
  | "inputMode"
  | "max"
  | "min"
  | "name"
  | "onBlur"
  | "onChange"
  | "onKeyDown"
  | "onPaste"
  | "ref"
  | "step"
  | "type"
  | "value"
>;

export type NumberInputMode = "text" | "decimal" | "numeric";

export interface INumberFormat {
  decimals: number;
  allowsNegative: boolean;
  // Sai do texto colado.
  suffix?: string;
}

export interface IFormNumberFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, NumberValue>,
  TTransformedValues,
> extends InputProps {
  control: Control<TFieldValues, unknown, TTransformedValues>;
  name: TName;
  label: ReactNode;
  description?: ReactNode;
  // Limitam as setas do teclado. O que a pessoa digita quem barra é o schema.
  min?: number;
  max?: number;
  decimals?: number;
  // Só aparece: não muda o valor guardado.
  suffix?: string;
}

export interface INumberEditInput extends INumberFormat {
  text: string;
  previousText: string;
  // O texto chegou inteiro, por arraste, sugestão do teclado ou preenchimento automático.
  isWholeText: boolean;
}

export interface INumberStepInput {
  value: NumberValue;
  direction: number;
  decimals: number;
  min?: number;
  max?: number;
}

export interface INumberDraft {
  value: number | null;
  text: string;
}
