import type { ComponentProps } from "react";

// ui-registry: search-input v0.3.0
export interface ISearchInputProps extends Omit<
  ComponentProps<"input">,
  | "aria-label"
  | "defaultValue"
  | "onChange"
  | "onCompositionEnd"
  | "onCompositionStart"
  | "onKeyDown"
  | "ref"
  | "type"
  | "value"
> {
  value: string;
  // Recebe o texto sem espaço nas pontas.
  onChange: (value: string) => void;
  // Em milissegundos.
  delay?: number;
  label?: string;
}
