import type { ReactNode } from "react";
import type { Control, DefaultValues, FieldValues } from "react-hook-form";
import type { z } from "zod";

import type { FieldPattern } from "@/lib/field-pattern.interface";

// ui-registry: form-wizard v0.5.0
export interface IFormWizardStep<TInput extends FieldValues, TOutput> {
  // Único entre as etapas.
  title: string;
  // Os campos da etapa, na ordem da tela.
  fields: readonly FieldPattern<TInput>[];
  content: (control: Control<TInput, unknown, TOutput>) => ReactNode;
}

export interface IFormWizardProps<TInput extends FieldValues, TOutput> {
  // Objeto do Zod com os campos de todas as etapas.
  schema: z.ZodType<TOutput, TInput>;
  defaultValues: DefaultValues<TInput>;
  steps: readonly IFormWizardStep<TInput, TOutput>[];
  // Se lançar, o erro vai para o campo, na etapa dele.
  onSubmit: (values: TOutput) => unknown;
  submitLabel?: string;
  // Desenhado uma vez, fora das etapas: trocar de etapa não o desmonta.
  guard?: (control: Control<TInput, unknown, TOutput>) => ReactNode;
}

// O tipo do subscribe no React Hook Form 7.55 não tem name nem type, que já chegam.
export interface IFieldChange {
  values: unknown;
  name?: string;
  type?: string;
}
