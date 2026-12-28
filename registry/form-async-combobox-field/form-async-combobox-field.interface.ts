import type { QueryKey } from "@tanstack/react-query";
import type { ReactNode } from "react";
import type { Control, FieldPathByValue, FieldValues } from "react-hook-form";

import type { IFormComboboxOption } from "@/components/form/form-combobox-field.interface";

// ui-registry: form-async-combobox-field v0.4.0
export interface IOptionSearch {
  // "" ao abrir: devolva a primeira página.
  search: string;
  // Repasse ao fetch: cancela a busca que ficou velha.
  signal: AbortSignal;
}

export interface IFormAsyncComboboxFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, string | undefined>,
  TTransformedValues,
> {
  control: Control<TFieldValues, unknown, TTransformedValues>;
  name: TName;
  label: ReactNode;
  // O campo acrescenta o texto da busca. Outro filtro usado em queryFn entra aqui.
  queryKey: QueryKey;
  queryFn: (input: IOptionSearch) => Promise<readonly IFormComboboxOption[]>;
  // Em edição: dá o rótulo do valor inicial, que pode não estar na primeira página.
  selectedOption?: IFormComboboxOption;
  description?: ReactNode;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  errorText?: string;
  disabled?: boolean;
  // Vai no botão que abre a lista.
  className?: string;
}
