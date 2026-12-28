import type { ComponentProps, ReactNode } from "react";
import type { Control, FieldPathByValue, FieldValues } from "react-hook-form";

import type { Switch } from "@/components/ui/switch";

// ui-registry: form-switch-field v0.4.0
type SwitchProps = Omit<
  ComponentProps<typeof Switch>,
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

export interface IFormSwitchFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, boolean | undefined>,
  TTransformedValues,
> extends SwitchProps {
  control: Control<TFieldValues, unknown, TTransformedValues>;
  name: TName;
  label: ReactNode;
  description?: ReactNode;
}
