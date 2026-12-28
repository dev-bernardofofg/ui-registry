import type { ComponentProps, ReactNode } from "react";
import type { Control, FieldValues } from "react-hook-form";

import type { Button } from "@/components/ui/button";

// ui-registry: form-submit-button v0.5.0
type ButtonProps = Omit<
  ComponentProps<typeof Button>,
  "aria-disabled" | "asChild" | "type"
>;

export interface IFormSubmitButtonProps<
  TFieldValues extends FieldValues,
  TTransformedValues,
> extends ButtonProps {
  control: Control<TFieldValues, unknown, TTransformedValues>;
  // O isPending da mutation, quando o handleSubmit não espera por ela.
  isPending?: boolean;
  pendingLabel?: ReactNode;
}
