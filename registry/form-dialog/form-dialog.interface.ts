import type { ReactNode, Ref } from "react";
import type { Control, DefaultValues, FieldValues } from "react-hook-form";
import type { z } from "zod";

import type { IDialogState } from "@/hooks/use-dialog-state.interface";
import type { FieldPattern } from "@/lib/field-pattern.interface";

// ui-registry: form-dialog v0.5.0
export type FormDialogState = Pick<
  IDialogState<unknown>,
  "open" | "close" | "contentKey" | "onCloseAutoFocus"
> &
  Partial<Pick<IDialogState<unknown>, "isLoading">>;

interface IFormDialogBaseProps<TInput extends FieldValues, TOutput> {
  // Objeto do Zod. A entrada dele são os valores do formulário.
  schema: z.ZodType<TOutput, TInput>;
  defaultValues: DefaultValues<TInput>;
  // Se lançar, o dialog fica aberto, com os dados e o erro.
  onSubmit: (values: TOutput) => unknown;
  // Os campos da tela, na ordem dela. Erro de campo fora daqui aparece acima dos botões.
  fields: readonly FieldPattern<TInput>[];
  submitLabel?: string;
  children: (control: Control<TInput, unknown, TOutput>) => ReactNode;
}

export interface IFormDialogProps<
  TInput extends FieldValues,
  TOutput,
> extends IFormDialogBaseProps<TInput, TOutput> {
  // O retorno de useDialogState().
  dialog: FormDialogState;
  title: string;
  description?: string;
}

export interface IFormDialogBodyProps<
  TInput extends FieldValues,
  TOutput,
> extends IFormDialogBaseProps<TInput, TOutput> {
  ref: Ref<Control<TInput, unknown, TOutput>>;
  canTakeFocus: boolean;
  onCancel: () => void;
  onSaved: () => void;
}

export interface IFormDialogLoadingProps {
  onType: () => void;
}
