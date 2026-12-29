"use client";

// ui-registry: form-date-field v0.6.0
import { useId, useState } from "react";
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

import { DATE_MASK } from "./form-date-field.constant";
import type {
  DayValue,
  IFormDateFieldProps,
} from "./form-date-field.interface";
import { readDay, toDayText, toDayValue } from "./form-date-field.util";
import { DateInput } from "./form-date-field-input";

export function FormDateField<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, DayValue>,
  TTransformedValues,
>({
  control,
  name,
  label,
  description,
  disabled,
  placeholder = "dd/mm/aaaa",
  invalidMessage = "Data inválida",
  ...inputProps
}: IFormDateFieldProps<TFieldValues, TName, TTransformedValues>) {
  const inputId = useId();
  const descriptionId = `${inputId}-description`;
  const errorId = `${inputId}-error`;
  const [isFocused, setIsFocused] = useState(false);

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const isDisabled = Boolean(disabled || field.disabled);
        const value: DayValue = field.value;
        const selectedDay = readDay(value);
        const isWrongDate = Boolean(value) && !selectedDay && !isFocused;
        const isInvalid = fieldState.invalid || isWrongDate;
        let errorMessage = fieldState.error?.message;
        if (!errorMessage && isWrongDate) errorMessage = invalidMessage;

        const describedBy: string[] = [];
        if (description) describedBy.push(descriptionId);
        if (errorMessage) describedBy.push(errorId);

        return (
          <Field data-invalid={isInvalid} data-disabled={isDisabled}>
            <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
            <DateInput
              {...inputProps}
              ref={field.ref}
              name={field.name}
              id={inputId}
              text={toDayText(value)}
              mask={DATE_MASK}
              selectedDay={selectedDay}
              placeholder={placeholder}
              disabled={isDisabled}
              aria-invalid={isInvalid}
              aria-describedby={describedBy.join(" ") || undefined}
              onTextChange={(text) => field.onChange(toDayValue(text))}
              onDaySelect={field.onChange}
              onCalendarClose={field.onBlur}
              onFocus={() => setIsFocused(true)}
              onBlur={() => {
                setIsFocused(false);
                field.onBlur();
              }}
            />
            {description && (
              <FieldDescription id={descriptionId}>
                {description}
              </FieldDescription>
            )}
            {errorMessage && (
              <FieldError id={errorId}>{errorMessage}</FieldError>
            )}
          </Field>
        );
      }}
    />
  );
}
