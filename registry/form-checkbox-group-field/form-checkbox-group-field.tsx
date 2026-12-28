"use client";

// ui-registry: form-checkbox-group-field v0.4.0
import { type FocusEvent, useId } from "react";
import {
  Controller,
  type FieldPathByValue,
  type FieldValues,
  get,
} from "react-hook-form";

import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";

import type { IFormCheckboxGroupFieldProps } from "./form-checkbox-group-field.interface";
import {
  addMissingOptions,
  toFieldMessages,
  toggleOption,
} from "./form-checkbox-group-field.util";

export function FormCheckboxGroupField<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, string[] | undefined>,
  TTransformedValues,
>({
  control,
  name,
  label,
  options,
  description,
  disabled,
  className,
}: IFormCheckboxGroupFieldProps<TFieldValues, TName, TTransformedValues>) {
  const groupId = useId();
  const descriptionId = `${groupId}-description`;
  const errorId = `${groupId}-error`;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState, formState }) => {
        const value: string[] = field.value || [];
        const initialValue = get(formState.defaultValues, name);
        const visibleOptions = addMissingOptions({
          options,
          value,
          initialValue,
        });
        const firstEnabled = visibleOptions.findIndex(
          (option) => !option.disabled,
        );
        // O valor pode ter espaço, que quebraria o aria-describedby.
        const toOptionId = (position: number) => `${groupId}-${position}`;
        const isGroupDisabled = Boolean(disabled || field.disabled);
        const messages = toFieldMessages(fieldState.error);
        const describedBy: string[] = [];
        if (description) describedBy.push(descriptionId);
        if (messages.length > 0) describedBy.push(errorId);

        const handleToggle = (option: string, isChecked: boolean) => {
          // O reset() do React Hook Form também limpa o <form>,
          // e o Radix avisa como se fosse a pessoa: o erro voltaria.
          if (window.event?.type === "reset") return;
          const nextValue = toggleOption({
            options: visibleOptions,
            value,
            initialValue,
            option,
            isChecked,
          });
          const nextOptions = addMissingOptions({
            options,
            value: nextValue,
            initialValue,
          });
          // A caixa que saiu das opções some ao desmarcar: sem isto, o foco iria para o body.
          if (nextOptions.length < visibleOptions.length) {
            document.getElementById(toOptionId(firstEnabled))?.focus();
          }
          field.onChange(nextValue);
        };

        // Passar de uma opção para outra não é sair do campo.
        const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
          if (event.currentTarget.contains(event.relatedTarget)) return;
          field.onBlur();
        };

        return (
          <FieldSet
            className="min-w-0"
            aria-describedby={describedBy.join(" ") || undefined}
          >
            <FieldLegend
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
            <FieldGroup
              data-slot="checkbox-group"
              className={className}
              onBlur={handleBlur}
            >
              {visibleOptions.map((option, position) => {
                const optionId = toOptionId(position);
                const optionDescriptionId = `${optionId}-description`;
                const isDisabled = Boolean(isGroupDisabled || option.disabled);
                const optionDescribedBy: string[] = [];
                if (option.description) {
                  optionDescribedBy.push(optionDescriptionId);
                }
                if (messages.length > 0) optionDescribedBy.push(errorId);

                return (
                  <Field
                    key={option.value}
                    orientation="horizontal"
                    data-invalid={fieldState.invalid}
                    data-disabled={isDisabled}
                  >
                    <Checkbox
                      ref={position === firstEnabled ? field.ref : undefined}
                      id={optionId}
                      name={field.name}
                      value={option.value}
                      checked={value.includes(option.value)}
                      onCheckedChange={(checked) =>
                        handleToggle(option.value, checked === true)
                      }
                      disabled={isDisabled}
                      aria-invalid={fieldState.invalid}
                      aria-describedby={
                        optionDescribedBy.join(" ") || undefined
                      }
                    />
                    <FieldContent>
                      <FieldLabel htmlFor={optionId}>{option.label}</FieldLabel>
                      {option.description && (
                        <FieldDescription id={optionDescriptionId}>
                          {option.description}
                        </FieldDescription>
                      )}
                    </FieldContent>
                  </Field>
                );
              })}
            </FieldGroup>
            {messages.length > 0 && (
              <FieldError id={errorId} errors={messages} />
            )}
          </FieldSet>
        );
      }}
    />
  );
}
