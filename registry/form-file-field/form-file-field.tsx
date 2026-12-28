"use client";

// ui-registry: form-file-field v0.4.0
import { cn } from "cn";
import { UploadIcon, XIcon } from "lucide-react";
import {
  type ChangeEvent,
  type DragEvent,
  type MouseEvent,
  useId,
  useRef,
  useState,
} from "react";
import {
  type FieldPathByValue,
  type FieldValues,
  useController,
} from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";

import type {
  ICheckedFiles,
  IFormFileFieldProps,
} from "./form-file-field.interface";
import {
  addFiles,
  formatFileSize,
  toFileKey,
  toFileMessages,
} from "./form-file-field.util";
import { FormFilePreview } from "./form-file-preview";

export function FormFileField<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, File[] | undefined>,
  TTransformedValues,
>({
  control,
  name,
  label,
  description,
  accept,
  multiple = false,
  currentUrl,
  disabled,
}: IFormFileFieldProps<TFieldValues, TName, TTransformedValues>) {
  const buttonId = useId();
  const labelId = `${buttonId}-label`;
  const descriptionId = `${buttonId}-description`;
  const errorId = `${buttonId}-error`;
  const inputRef = useRef<HTMLInputElement>(null);
  const { field, fieldState } = useController({ control, name });
  // Separado do field: o lint do Compiler trataria field.value como leitura de ref.
  const { ref: fieldRef, value: fieldValue, onChange, onBlur } = field;
  const [isDragging, setIsDragging] = useState(false);

  const files: File[] = fieldValue || [];
  const { error } = fieldState;
  const [checked, setChecked] = useState<ICheckedFiles>({ error, files });
  // O erro vale para os arquivos de quando ele chegou: sem isto, remover o errado culparia o seguinte.
  if (error !== checked.error) setChecked({ error, files });
  const isDisabled = Boolean(disabled || field.disabled);
  const messages = toFileMessages({
    error,
    checkedFiles: checked.files,
    files,
  });
  const describedBy: string[] = [];
  if (description) describedBy.push(descriptionId);
  if (messages.length > 0) describedBy.push(errorId);

  const handleAdd = (added: readonly File[]) => {
    if (added.length === 0) return;
    onChange(addFiles({ current: files, added, isMultiple: multiple }));
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    // Copia antes de limpar: a FileList esvazia junto com o input.
    const added = Array.from(event.target.files || []);
    // Sem limpar, escolher de novo o mesmo arquivo não dispara change.
    event.target.value = "";
    handleAdd(added);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (!event.dataTransfer.types.includes("Files")) return;
    // Sem o preventDefault, soltar abre o arquivo no lugar da página.
    event.preventDefault();
    if (isDisabled) {
      event.dataTransfer.dropEffect = "none";
      return;
    }
    event.dataTransfer.dropEffect = "copy";
    setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    const { currentTarget, relatedTarget } = event;
    // Passar por cima de um filho também dispara dragleave.
    if (
      relatedTarget instanceof Node &&
      currentTarget.contains(relatedTarget)
    ) {
      return;
    }
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    if (!event.dataTransfer.types.includes("Files")) return;
    event.preventDefault();
    setIsDragging(false);
    if (isDisabled) return;
    handleAdd(Array.from(event.dataTransfer.files));
  };

  // O botão some junto com o arquivo: sem isto, o foco iria para o body.
  const handleRemove = (event: MouseEvent<HTMLButtonElement>, file: File) => {
    const item = event.currentTarget.closest("li");
    const neighbor = item?.nextElementSibling || item?.previousElementSibling;
    let nextFocus = neighbor?.querySelector("button");
    if (!nextFocus) {
      nextFocus = event.currentTarget
        .closest("[data-slot=field]")
        ?.querySelector("button");
    }
    nextFocus?.focus();
    onChange(files.filter((entry) => entry !== file));
  };

  return (
    <Field data-invalid={fieldState.invalid} data-disabled={isDisabled}>
      <FieldLabel id={labelId} htmlFor={buttonId}>
        {label}
      </FieldLabel>
      <div
        data-dragging={isDragging}
        data-invalid={fieldState.invalid}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "flex flex-col items-center gap-2 rounded-md border border-dashed border-input p-4 text-center transition-colors",
          "data-[dragging=true]:border-primary data-[dragging=true]:bg-accent data-[invalid=true]:border-destructive",
          isDisabled && "opacity-50",
        )}
      >
        <input
          ref={inputRef}
          type="file"
          hidden
          accept={accept}
          multiple={multiple}
          disabled={isDisabled}
          onChange={handleChange}
        />
        <Button
          ref={fieldRef}
          id={buttonId}
          type="button"
          variant="outline"
          size="sm"
          disabled={isDisabled}
          onClick={() => inputRef.current?.click()}
          onBlur={onBlur}
          className="text-foreground dark:aria-invalid:border-destructive"
          aria-labelledby={`${labelId} ${buttonId}`}
          aria-invalid={fieldState.invalid}
          aria-describedby={describedBy.join(" ") || undefined}
        >
          <UploadIcon />
          {multiple ? "Escolher arquivos" : "Escolher arquivo"}
        </Button>
        <p className="text-xs text-muted-foreground">ou arraste para cá</p>
        {/* Aqui dentro porque o Field estica sr-only: nome comprido rolaria a página. */}
        <p role="status" className="sr-only">
          {files.map((file) => file.name).join(", ")}
        </p>
      </div>
      {currentUrl && files.length === 0 && (
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <img
            src={currentUrl}
            alt=""
            className="size-10 shrink-0 rounded-md bg-muted object-cover"
          />
          Imagem atual
        </div>
      )}
      {files.length > 0 && (
        <ul aria-labelledby={labelId} className="flex flex-col gap-2">
          {files.map((file) => (
            <li
              key={toFileKey(file)}
              className="flex min-w-0 items-center gap-3 rounded-md border p-2 text-sm text-foreground"
            >
              <FormFilePreview file={file} />
              <span className="min-w-0 flex-1">
                <span className="block truncate">{file.name}</span>
                <span className="block text-xs text-muted-foreground">
                  {formatFileSize(file.size)}
                </span>
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                disabled={isDisabled}
                aria-label={`Remover ${file.name}`}
                onClick={(event) => handleRemove(event, file)}
              >
                <XIcon />
              </Button>
            </li>
          ))}
        </ul>
      )}
      {description && (
        <FieldDescription id={descriptionId}>{description}</FieldDescription>
      )}
      {messages.length > 0 && (
        <FieldError
          id={errorId}
          errors={messages}
          // Nome de arquivo comprido, sem espaço, faria a página rolar para o lado.
          className="[overflow-wrap:anywhere]"
        />
      )}
    </Field>
  );
}
