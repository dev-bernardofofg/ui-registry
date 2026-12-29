"use client";

// ui-registry: form-currency-field v0.6.0
import {
  type ChangeEvent,
  type ClipboardEvent,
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
import { formatCurrency } from "@/lib/format-br";

import type {
  CurrencyValue,
  ICurrencyComposition,
  IFormCurrencyFieldProps,
} from "./form-currency-field.interface";
import {
  parseCurrency,
  readCaret,
  readInputDetails,
  toComposedEdit,
  toCurrencyEdit,
  writeInput,
} from "./form-currency-field.util";

export function FormCurrencyField<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, CurrencyValue>,
  TTransformedValues,
>({
  control,
  name,
  label,
  description,
  disabled,
  ...inputProps
}: IFormCurrencyFieldProps<TFieldValues, TName, TTransformedValues>) {
  const inputId = useId();
  const descriptionId = `${inputId}-description`;
  const errorId = `${inputId}-error`;
  const [composition, setComposition] = useState<ICurrencyComposition | null>(
    null,
  );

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

        const value: CurrencyValue = field.value;
        let displayText = formatCurrency(value);
        // Reescrever durante a composição faz o teclado do Android repetir dígitos.
        if (composition && composition.value === value) {
          displayText = composition.text;
        }

        const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
          const input = event.target;
          const details = readInputDetails(event.nativeEvent);
          const edit = toCurrencyEdit({
            ...details,
            text: input.value,
            caret: readCaret(input),
            previousText: displayText,
            previousValue: value,
          });
          if (details.isComposing) {
            setComposition({ value: edit.value, text: input.value });
          } else {
            writeInput(input, edit);
          }
          field.onChange(edit.value);
        };

        const handleCompositionEnd = (
          event: CompositionEvent<HTMLInputElement>,
        ) => {
          if (!composition) return;
          setComposition(null);
          const input = event.currentTarget;
          writeInput(
            input,
            toComposedEdit(value, input.value, readCaret(input)),
          );
        };

        // A digitação entra pela direita. Colada assim, "1.234" viraria R$ 12,34.
        const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
          event.preventDefault();
          if (event.currentTarget.readOnly) return;
          const amount = parseCurrency(event.clipboardData.getData("text"));
          if (amount !== null) field.onChange(amount);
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
              onPaste={handlePaste}
              id={inputId}
              type="text"
              inputMode="numeric"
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
