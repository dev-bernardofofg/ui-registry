"use client";

// ui-registry: form-switch-field v0.5.0
import { useId } from "react";
import {
  Controller,
  type FieldPathByValue,
  type FieldValues,
} from "react-hook-form";

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";

import type { IFormSwitchFieldProps } from "./form-switch-field.interface";

export function FormSwitchField<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, boolean | undefined>,
  TTransformedValues,
>({
  control,
  name,
  label,
  description,
  disabled,
  ...switchProps
}: IFormSwitchFieldProps<TFieldValues, TName, TTransformedValues>) {
  const switchId = useId();
  const descriptionId = `${switchId}-description`;
  const errorId = `${switchId}-error`;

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

        const handleCheckedChange = (checked: boolean) => {
          // O reset() do React Hook Form também limpa o <form>,
          // e o Radix avisa como se fosse a pessoa: o erro voltaria.
          if (window.event?.type === "reset") return;
          field.onChange(checked);
        };

        return (
          <Field
            orientation="horizontal"
            data-invalid={fieldState.invalid}
            data-disabled={isDisabled}
          >
            <FieldContent>
              <FieldLabel htmlFor={switchId}>{label}</FieldLabel>
              {description && (
                <FieldDescription id={descriptionId}>
                  {description}
                </FieldDescription>
              )}
              {errorMessage && (
                <FieldError id={errorId} errors={[fieldState.error]} />
              )}
            </FieldContent>
            <Switch
              {...switchProps}
              ref={field.ref}
              id={switchId}
              name={field.name}
              checked={Boolean(field.value)}
              onCheckedChange={handleCheckedChange}
              onBlur={field.onBlur}
              disabled={isDisabled}
              aria-invalid={fieldState.invalid}
              aria-describedby={describedBy.join(" ") || undefined}
            />
          </Field>
        );
      }}
    />
  );
}
