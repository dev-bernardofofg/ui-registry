import type { ComponentProps, ReactNode } from "react";
import type { Control, FieldPathByValue, FieldValues } from "react-hook-form";

import type { Input } from "@/components/ui/input";

// ui-registry: form-text-field v0.3.0
export type FormTextFieldType =
  "text" | "email" | "password" | "search" | "tel" | "url";

export type TextMask = (value: string) => string;

type InputProps = Omit<
  ComponentProps<typeof Input>,
  | "aria-describedby"
  | "aria-invalid"
  | "defaultValue"
  | "id"
  | "name"
  | "onBlur"
  | "onChange"
  | "ref"
  | "type"
  | "value"
>;

export interface IFormTextFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, string | undefined>,
  TTransformedValues,
> extends InputProps {
  control: Control<TFieldValues, unknown, TTransformedValues>;
  name: TName;
  label: ReactNode;
  description?: ReactNode;
  type?: FormTextFieldType;
  // Recebe também valor parcial. Aplicar duas vezes deve dar o mesmo resultado.
  mask?: TextMask;
}

export interface IInputDetails {
  inputType: string;
  isComposing: boolean;
}

export interface IMaskEditInput {
  text: string;
  caret: number;
  previousText: string;
  inputType: string;
  mask: TextMask;
}

export interface IMaskEdit {
  text: string;
  caret: number;
}
