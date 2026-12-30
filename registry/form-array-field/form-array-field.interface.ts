import type { ReactNode } from "react";
import type {
  Control,
  FieldArray,
  FieldArrayPath,
  FieldPath,
  FieldValues,
} from "react-hook-form";

// ui-registry: form-array-field v0.6.1
export type ListPath<TFieldValues extends FieldValues> =
  FieldArrayPath<TFieldValues> & FieldPath<TFieldValues>;

export interface IFormArrayRow {
  index: number;
}

export interface IFormArrayFieldProps<
  TFieldValues extends FieldValues,
  TName extends ListPath<TFieldValues>,
  TTransformedValues,
> {
  control: Control<TFieldValues, unknown, TTransformedValues>;
  name: TName;
  label: string;
  // No singular: "Adicionar parcela", "Remover parcela 2".
  itemLabel?: string;
  description?: ReactNode;
  emptyItem: FieldArray<TFieldValues, TName>;
  // Escondem os botões. Quem barra o envio é o schema.
  min?: number;
  max?: number;
  disabled?: boolean;
  children: (row: IFormArrayRow) => ReactNode;
}
