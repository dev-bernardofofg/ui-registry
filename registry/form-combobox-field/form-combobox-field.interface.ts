import type { ReactNode } from "react";
import type { Control, FieldPathByValue, FieldValues } from "react-hook-form";

// ui-registry: form-combobox-field v0.5.0
export interface IFormComboboxOption {
  // Texto que aparece e em que a busca procura.
  label: string;
  // "" é reservado para "nada escolhido".
  value: string;
  disabled?: boolean;
}

export interface IHighlightedOptionInput {
  // A lista inteira. Sem mudança, deve ser a mesma referência entre renderizações.
  options: readonly IFormComboboxOption[];
  // As que passaram na busca.
  visibleOptions: readonly IFormComboboxOption[];
  isOpen: boolean;
}

export interface IFormComboboxFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, string | undefined>,
  TTransformedValues,
> {
  control: Control<TFieldValues, unknown, TTransformedValues>;
  name: TName;
  label: ReactNode;
  options: readonly IFormComboboxOption[];
  description?: ReactNode;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  // Vai no botão que abre a lista.
  className?: string;
}
