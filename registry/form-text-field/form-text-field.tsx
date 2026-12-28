"use client";

// ui-registry: form-text-field v0.4.0
import {
  type ChangeEvent,
  type CompositionEvent,
  useId,
  useState,
} from "react";
import {
  Controller,
  type FieldPathByValue,
  type FieldValues,
} from "react-hook-form";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

import type { IFormTextFieldProps } from "./form-text-field.interface";
import {
  readCaret,
  readInputDetails,
  toMaskEdit,
  writeInput,
} from "./form-text-field.util";

export function FormTextField<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, string | undefined>,
  TTransformedValues,
>({
  control,
  name,
  label,
  description,
  disabled,
  mask,
  onCompositionEnd,
  type = "text",
  ...inputProps
}: IFormTextFieldProps<TFieldValues, TName, TTransformedValues>) {
  const inputId = useId();
  const descriptionId = `${inputId}-description`;
  const errorId = `${inputId}-error`;
  const [composingText, setComposingText] = useState<string | null>(null);

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const isDisabled = Boolean(disabled || field.disabled);
        const errorMessage = fieldState.error?.message;
        const describedBy: string[] = [];
        if (description) describedBy.push(descriptionId);
        if (errorMessage) describedBy.push(errorId);

        const value: string | undefined = field.value;
        let displayText = value;
        // Reescrever durante a composição faz o teclado do Android repetir caracteres.
        if (mask && value && value !== composingText) displayText = mask(value);

        const commitMask = (input: HTMLInputElement, inputType: string) => {
          if (!mask) return;
          const edit = toMaskEdit({
            text: input.value,
            caret: readCaret(input),
            previousText: displayText || "",
            inputType,
            mask,
          });
          writeInput(input, edit);
          field.onChange(edit.text);
        };

        const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
          if (!mask) {
            field.onChange(event);
            return;
          }
          const { inputType, isComposing } = readInputDetails(
            event.nativeEvent,
          );
          if (isComposing) {
            setComposingText(event.target.value);
            field.onChange(event.target.value);
            return;
          }
          commitMask(event.target, inputType);
        };

        const handleCompositionEnd = (
          event: CompositionEvent<HTMLInputElement>,
        ) => {
          onCompositionEnd?.(event);
          // Tocar no texto pode abrir e fechar uma composição sem mudar nada.
          if (composingText === null) return;
          setComposingText(null);
          commitMask(event.currentTarget, "");
        };

        return (
          <Field data-invalid={fieldState.invalid} data-disabled={isDisabled}>
            <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
            <Input
              {...inputProps}
              {...field}
              value={displayText}
              onChange={handleChange}
              onCompositionEnd={handleCompositionEnd}
              id={inputId}
              type={type}
              disabled={isDisabled}
              aria-invalid={fieldState.invalid}
              aria-describedby={describedBy.join(" ") || undefined}
            />
            {description && (
              <FieldDescription id={descriptionId}>
                {description}
              </FieldDescription>
            )}
            {errorMessage && (
              <FieldError id={errorId} errors={[fieldState.error]} />
            )}
          </Field>
        );
      }}
    />
  );
}
