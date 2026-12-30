import type { ComponentProps, ReactNode } from "react";
import type { Control, FieldPathByValue, FieldValues } from "react-hook-form";

import type { InputGroupInput } from "@/components/ui/input-group";

// ui-registry: form-password-field v0.6.1
export type PasswordAutoComplete = "new-password" | "current-password";

export interface IPasswordRule {
  label: string;
  test: (password: string) => boolean;
}

type InputProps = Omit<
  ComponentProps<typeof InputGroupInput>,
  | "aria-describedby"
  | "aria-invalid"
  | "autoComplete"
  | "defaultValue"
  | "id"
  | "name"
  | "onBlur"
  | "onChange"
  | "ref"
  | "type"
  | "value"
>;

export interface IFormPasswordFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, string | undefined>,
  TTransformedValues,
> extends InputProps {
  control: Control<TFieldValues, unknown, TTransformedValues>;
  name: TName;
  label: ReactNode;
  // Cadastro e troca: "new-password". Login e senha atual: "current-password".
  autoComplete: PasswordAutoComplete;
  description?: ReactNode;
  // Só aparecem: quem barra o envio é o schema, que deve usar a mesma lista.
  rules?: readonly IPasswordRule[];
}
