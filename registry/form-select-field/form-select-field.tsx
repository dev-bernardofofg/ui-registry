"use client";

// ui-registry: form-select-field v0.5.0
import { type FocusEvent, useId } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import type { IFormSelectFieldProps } from "./form-select-field.interface";

export function FormSelectField<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, string | undefined>,
  TTransformedValues,
>({
  control,
  name,
  label,
  options,
  description,
  placeholder,
  disabled,
  className,
}: IFormSelectFieldProps<TFieldValues, TName, TTransformedValues>) {
  const triggerId = useId();
  const descriptionId = `${triggerId}-description`;
  const errorId = `${triggerId}-error`;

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

        // Abrir a lista também tira o foco do trigger: sem o filtro, validaria antes da escolha.
        const handleBlur = (event: FocusEvent<HTMLButtonElement>) => {
          const isOpen =
            event.currentTarget.getAttribute("aria-expanded") === "true";
          if (!isOpen) field.onBlur();
        };

        const handleValueChange = (value: string) => {
          // O reset() do React Hook Form também limpa o <form>,
          // e o Radix avisa como se fosse a pessoa: o erro voltaria.
          if (window.event?.type === "reset") return;
          field.onChange(value);
        };

        return (
          <Field data-invalid={fieldState.invalid} data-disabled={isDisabled}>
            <FieldLabel htmlFor={triggerId}>{label}</FieldLabel>
            <Select
              name={field.name}
              value={field.value}
              onValueChange={handleValueChange}
              disabled={isDisabled}
            >
              <SelectTrigger
                ref={field.ref}
                onBlur={handleBlur}
                id={triggerId}
                className={className}
                aria-invalid={fieldState.invalid}
                aria-describedby={describedBy.join(" ") || undefined}
              >
                <SelectValue placeholder={placeholder} />
              </SelectTrigger>
              <SelectContent>
                {options.map((option) => (
                  <SelectItem
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                  >
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
