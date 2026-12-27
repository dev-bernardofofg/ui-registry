"use client";

// ui-registry: form-text-field v0.3.0
import { useId } from "react";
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
  type = "text",
  ...inputProps
}: IFormTextFieldProps<TFieldValues, TName, TTransformedValues>) {
  const inputId = useId();
  const descriptionId = `${inputId}-description`;
  const errorId = `${inputId}-error`;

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

        return (
          <Field data-invalid={fieldState.invalid} data-disabled={isDisabled}>
            <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
            <Input
              {...inputProps}
              {...field}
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
