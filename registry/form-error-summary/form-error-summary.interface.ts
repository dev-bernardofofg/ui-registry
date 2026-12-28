import type {
  Control,
  FieldErrors,
  FieldPath,
  FieldValues,
} from "react-hook-form";

import type { FieldPattern } from "@/lib/field-pattern.interface";

// ui-registry: form-error-summary v0.5.0
// As posições das linhas, a partir de 1, de fora para dentro.
export type ErrorLabel = string | ((...positions: number[]) => string);

export type ErrorLabels<TFieldValues extends FieldValues> = Partial<
  Record<FieldPattern<TFieldValues>, ErrorLabel>
>;

export interface IErrorEntry {
  // Vazio no erro que não é de um campo.
  name: string;
  message: string;
}

export interface IErrorLine extends IErrorEntry {
  label: string;
}

export interface IErrorLinesInput {
  errors: FieldErrors;
  labels: Readonly<Record<string, ErrorLabel | undefined>>;
}

export interface IFormErrorSummaryProps<
  TFieldValues extends FieldValues,
  TTransformedValues,
> {
  control: Control<TFieldValues, unknown, TTransformedValues>;
  // Na ordem da tela.
  labels: ErrorLabels<TFieldValues>;
  onSelect: (name: FieldPath<TFieldValues>) => void;
  title?: string;
  className?: string;
}
