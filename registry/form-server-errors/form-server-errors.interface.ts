import type {
  FieldPath,
  FieldValues,
  UseFormGetValues,
  UseFormSetError,
} from "react-hook-form";

import type { FieldPattern } from "@/lib/field-pattern.interface";

// ui-registry: form-server-errors v0.6.0
export interface IApplyServerErrorsInput<TFieldValues extends FieldValues> {
  error: unknown;
  setError: UseFormSetError<TFieldValues>;
  getValues: UseFormGetValues<TFieldValues>;
  // Os campos que estão na tela, na ordem dela.
  fields: readonly FieldPattern<TFieldValues>[];
  // Texto para erro que não veio da API, como falha no próprio código.
  fallback?: string;
}

export interface ISortServerErrorsInput {
  fieldErrors: Readonly<Record<string, string>>;
  fields: readonly string[];
  // O que está no formulário agora.
  values: unknown;
}

export interface IServerFieldError<TFieldValues extends FieldValues> {
  name: FieldPath<TFieldValues>;
  message: string;
}

export interface ISortedServerErrors<TFieldValues extends FieldValues> {
  placed: IServerFieldError<TFieldValues>[];
  // Mensagens de campo que a tela não tem.
  unplaced: string[];
}
