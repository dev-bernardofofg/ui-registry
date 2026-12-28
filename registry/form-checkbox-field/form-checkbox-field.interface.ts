import type { ComponentProps, ReactNode } from "react";
import type { Control, FieldPathByValue, FieldValues } from "react-hook-form";

import type { Checkbox } from "@/components/ui/checkbox";

// ui-registry: form-checkbox-field v0.5.0
type CheckboxProps = Omit<
  ComponentProps<typeof Checkbox>,
  | "aria-describedby"
  | "aria-invalid"
  | "asChild"
  | "checked"
  | "children"
  | "defaultChecked"
  | "id"
  | "name"
  | "onBlur"
  | "onCheckedChange"
  | "ref"
  | "value"
>;

export interface IFormCheckboxFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, boolean | undefined>,
  TTransformedValues,
> extends CheckboxProps {
  control: Control<TFieldValues, unknown, TTransformedValues>;
  name: TName;
  // Aceita link: clicar nele abre a página sem marcar a caixa.
  label: ReactNode;
  description?: ReactNode;
}
