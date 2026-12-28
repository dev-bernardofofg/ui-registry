"use client";

// ui-registry: form-radio-group-field v0.4.0
import { type FocusEvent, useId } from "react";
import {
  Controller,
  type FieldPathByValue,
  type FieldValues,
} from "react-hook-form";

import {
  FieldDescription,
  FieldError,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { RadioGroup } from "@/components/ui/radio-group";

import type { IFormRadioGroupFieldProps } from "./form-radio-group-field.interface";
import { FormRadioOption } from "./form-radio-option";

export function FormRadioGroupField<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, string | undefined>,
  TTransformedValues,
>({
  control,
  name,
  label,
  options,
  description,
  variant = "list",
  disabled,
  className,
}: IFormRadioGroupFieldProps<TFieldValues, TName, TTransformedValues>) {
  const groupId = useId();
  const legendId = `${groupId}-legend`;
  const descriptionId = `${groupId}-description`;
  const errorId = `${groupId}-error`;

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

        // Passar de uma opção para outra não é sair do campo.
        const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
          if (event.currentTarget.contains(event.relatedTarget)) return;
          field.onBlur();
        };

        const handleValueChange = (value: string) => {
          // O reset() do React Hook Form também limpa o <form>,
          // e o Radix avisa como se fosse a pessoa: o erro voltaria.
          if (window.event?.type === "reset") return;
          field.onChange(value);
        };

        return (
          <FieldSet className="min-w-0">
            <FieldLegend
              id={legendId}
              variant="label"
              data-invalid={fieldState.invalid}
              className="data-[invalid=true]:text-destructive"
            >
              {label}
            </FieldLegend>
            {description && (
              <FieldDescription id={descriptionId}>
                {description}
              </FieldDescription>
            )}
            <RadioGroup
              // O grupo do Radix passa o foco para a opção marcada ou para a primeira habilitada.
              ref={field.ref}
              name={field.name}
              value={field.value || ""}
              onValueChange={handleValueChange}
              onBlur={handleBlur}
              disabled={isDisabled}
              className={className}
              aria-labelledby={legendId}
              aria-invalid={fieldState.invalid}
              aria-describedby={describedBy.join(" ") || undefined}
            >
              {options.map((option, position) => (
                <FormRadioOption
                  key={option.value}
                  // O valor pode ter espaço, que quebraria o aria-describedby.
                  id={`${groupId}-${position}`}
                  option={option}
                  variant={variant}
                  isInvalid={fieldState.invalid}
                  isDisabled={Boolean(isDisabled || option.disabled)}
                />
              ))}
            </RadioGroup>
            {errorMessage && (
              <FieldError id={errorId} errors={[fieldState.error]} />
            )}
          </FieldSet>
        );
      }}
    />
  );
}
