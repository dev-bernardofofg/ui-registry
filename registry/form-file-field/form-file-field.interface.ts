import type { ReactNode } from "react";
import type { Control, FieldPathByValue, FieldValues } from "react-hook-form";

// ui-registry: form-file-field v0.5.0
export interface IFormFileFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, File[] | undefined>,
  TTransformedValues,
> {
  control: Control<TFieldValues, unknown, TTransformedValues>;
  name: TName;
  label: ReactNode;
  description?: ReactNode;
  // Só filtra a janela de escolha: arquivo solto no campo passa, e quem barra é o schema.
  accept?: string;
  // Sem ele, escolher de novo troca o arquivo. O valor é sempre File[].
  multiple?: boolean;
  // Imagem que já está no servidor. Só aparece: nunca entra no valor do formulário.
  currentUrl?: string;
  disabled?: boolean;
}

export interface IFormFilePreviewProps {
  file: File;
}

export interface ICheckedFiles {
  error: unknown;
  files: readonly File[];
}

export interface IFileMessagesInput {
  error: unknown;
  // Os arquivos de quando o erro chegou: a posição do erro é a deles.
  checkedFiles: readonly File[];
  files: readonly File[];
}

export interface IAddFilesInput {
  current: readonly File[];
  added: readonly File[];
  isMultiple: boolean;
}

export interface IFieldMessage {
  message: string;
}
