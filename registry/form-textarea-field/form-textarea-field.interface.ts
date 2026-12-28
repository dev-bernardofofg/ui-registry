import type { ComponentProps, ReactNode } from "react";
import type { Control, FieldPathByValue, FieldValues } from "react-hook-form";

import type { Textarea } from "@/components/ui/textarea";

// ui-registry: form-textarea-field v0.4.0
type TextareaProps = Omit<
  ComponentProps<typeof Textarea>,
  | "aria-describedby"
  | "aria-invalid"
  | "defaultValue"
  | "id"
  | "name"
  | "onBlur"
  | "onChange"
  | "ref"
  | "value"
>;

export interface IFormTextareaFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, string | undefined>,
  TTransformedValues,
> extends TextareaProps {
  control: Control<TFieldValues, unknown, TTransformedValues>;
  name: TName;
  label: ReactNode;
  description?: ReactNode;
}
