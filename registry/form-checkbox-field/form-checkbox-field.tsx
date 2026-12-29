"use client";

// ui-registry: form-checkbox-field v0.6.0
import { useId } from "react";
import {
  Controller,
  type FieldPathByValue,
  type FieldValues,
} from "react-hook-form";

import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";

import type { IFormCheckboxFieldProps } from "./form-checkbox-field.interface";

export function FormCheckboxField<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, boolean | undefined>,
  TTransformedValues,
>({
  control,
  name,
  label,
  description,
  disabled,
  ...checkboxProps
}: IFormCheckboxFieldProps<TFieldValues, TName, TTransformedValues>) {
  const checkboxId = useId();
  const descriptionId = `${checkboxId}-description`;
  const errorId = `${checkboxId}-error`;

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

        const handleCheckedChange = (checked: boolean | "indeterminate") => {
          // O reset() do React Hook Form também limpa o <form>,
          // e o Radix avisa como se fosse a pessoa: o erro voltaria.
          if (window.event?.type === "reset") return;
          field.onChange(checked === true);
        };

        return (
          <Field
            orientation="horizontal"
            data-invalid={fieldState.invalid}
            data-disabled={isDisabled}
          >
            <Checkbox
              {...checkboxProps}
              ref={field.ref}
              id={checkboxId}
              name={field.name}
              checked={Boolean(field.value)}
              onCheckedChange={handleCheckedChange}
              onBlur={field.onBlur}
              disabled={isDisabled}
              aria-invalid={fieldState.invalid}
              aria-describedby={describedBy.join(" ") || undefined}
            />
            <FieldContent>
              {/* O FieldLabel é flex: com link no meio, cada trecho do texto viraria uma coluna. */}
              <FieldLabel
                htmlFor={checkboxId}
                className="block [&_a]:underline [&_a]:underline-offset-4"
              >
                {label}
              </FieldLabel>
              {description && (
                <FieldDescription id={descriptionId}>
                  {description}
                </FieldDescription>
              )}
              {errorMessage && (
                <FieldError id={errorId} errors={[fieldState.error]} />
              )}
            </FieldContent>
          </Field>
        );
      }}
    />
  );
}
