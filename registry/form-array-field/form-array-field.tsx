"use client";

// ui-registry: form-array-field v0.5.0
import { PlusIcon, XIcon } from "lucide-react";
import { type MouseEvent, useEffect, useId, useRef } from "react";
import {
  type FieldValues,
  get,
  useController,
  useFieldArray,
} from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  FieldDescription,
  FieldError,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";

import type {
  IFormArrayFieldProps,
  ListPath,
} from "./form-array-field.interface";
import { focusFirstInvalid, readListMessage } from "./form-array-field.util";

export function FormArrayField<
  TFieldValues extends FieldValues,
  TName extends ListPath<TFieldValues>,
  TTransformedValues,
>({
  control,
  name,
  label,
  itemLabel = "item",
  description,
  emptyItem,
  min = 0,
  max = Infinity,
  disabled = false,
  children,
}: IFormArrayFieldProps<TFieldValues, TName, TTransformedValues>) {
  const listId = useId();
  const descriptionId = `${listId}-description`;
  const errorId = `${listId}-error`;
  const listRef = useRef<HTMLFieldSetElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const { fields, append, remove } = useFieldArray({ control, name });
  const { field, fieldState } = useController({ control, name });
  const { ref: registerFocus } = field;

  // O React Hook Form foca o primeiro erro pela ordem em que os campos montaram: a linha nova
  // perderia para o campo que está abaixo da lista. Registrada, a lista responde na vez dela.
  useEffect(() => {
    registerFocus({
      focus: () => {
        const isFocused = focusFirstInvalid(
          get(control._fields, name),
          get(control._formState.errors, name),
        );
        if (!isFocused) listRef.current?.focus();
      },
    });
    // fields: há versão que perde o registro ao adicionar ou remover linha.
  }, [registerFocus, control, name, fields]);

  const count = fields.length;
  const canAdd = !disabled && count < max;
  const canRemove = !disabled && count > min;
  const errorMessage = readListMessage(fieldState.error);
  const describedBy: string[] = [];
  if (description) describedBy.push(descriptionId);
  if (errorMessage) describedBy.push(errorId);

  // O botão some junto com a linha: sem isto, o foco iria para o body.
  const handleRemove = (
    event: MouseEvent<HTMLButtonElement>,
    index: number,
  ) => {
    // A linha de baixo sobe para o mesmo lugar: o segundo clique de um clique duplo a apagaria.
    if (event.detail > 1) return;
    const row = event.currentTarget.closest("li");
    const neighbor = row?.nextElementSibling || row?.previousElementSibling;
    const nextButton = neighbor?.querySelector<HTMLButtonElement>(
      ":scope > [data-slot=button]",
    );
    // No mínimo, as linhas que ficam perdem o botão de remover.
    const willKeepButtons = count - 1 > min;
    if (nextButton && willKeepButtons) nextButton.focus();
    else if (addRef.current) addRef.current.focus();
    else listRef.current?.focus();
    remove(index);
  };

  return (
    <FieldSet
      ref={listRef}
      tabIndex={-1}
      data-invalid={fieldState.invalid}
      aria-describedby={describedBy.join(" ") || undefined}
      className="min-w-0 gap-3 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <FieldLegend variant="label">{label}</FieldLegend>
      {description && (
        <FieldDescription id={descriptionId}>{description}</FieldDescription>
      )}
      {count === 0 && (
        <p className="rounded-md border border-dashed p-4 text-center text-sm text-muted-foreground">
          Lista vazia
        </p>
      )}
      {count > 0 && (
        <ul className="flex flex-col gap-3">
          {fields.map(({ id }, index) => (
            <li
              key={id}
              className="flex items-start gap-2 rounded-md border p-3"
            >
              <div
                role="group"
                aria-label={`${itemLabel} ${index + 1}`}
                className="flex min-w-0 flex-1 flex-col gap-4"
              >
                {children({ index })}
              </div>
              {canRemove && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Remover ${itemLabel} ${index + 1}`}
                  onClick={(event) => handleRemove(event, index)}
                >
                  <XIcon />
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      {canAdd && (
        <Button
          ref={addRef}
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          // O foco vai para o primeiro campo da linha nova.
          onClick={() => append(emptyItem)}
        >
          <PlusIcon />
          Adicionar {itemLabel}
        </Button>
      )}
      {!disabled && count >= max && (
        <p className="text-sm text-muted-foreground">
          Limite de {max} atingido
        </p>
      )}
      {errorMessage && <FieldError id={errorId}>{errorMessage}</FieldError>}
      <p role="status" className="sr-only">
        {label}: {count}
      </p>
    </FieldSet>
  );
}
