"use client";

// ui-registry: form-datetime-field v0.5.0
import { useId, useState } from "react";
import {
  Controller,
  type FieldPathByValue,
  type FieldValues,
} from "react-hook-form";

import { DateInput } from "@/components/form/form-date-field-input";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { BR_TIME_ZONE } from "@/lib/date-br.constant";

import { DATE_TIME_MASK } from "./form-datetime-field.constant";
import type {
  IFormDatetimeFieldProps,
  InstantValue,
} from "./form-datetime-field.interface";
import {
  readInstantDay,
  replaceDay,
  toDateTimeText,
  toInstantValue,
} from "./form-datetime-field.util";

export function FormDatetimeField<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, InstantValue>,
  TTransformedValues,
>({
  control,
  name,
  label,
  description,
  disabled,
  timeZone = BR_TIME_ZONE,
  placeholder = "dd/mm/aaaa hh:mm",
  invalidMessage = "Data ou hora inválida",
  ...inputProps
}: IFormDatetimeFieldProps<TFieldValues, TName, TTransformedValues>) {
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
        const value: InstantValue = field.value;
        const text = toDateTimeText(value, timeZone);
        const selectedDay = readInstantDay(value, timeZone);
        const isWrongDate = Boolean(value) && !selectedDay && !isFocused;
        const isInvalid = fieldState.invalid || isWrongDate;
        let errorMessage = fieldState.error?.message;
        if (!errorMessage && isWrongDate) errorMessage = invalidMessage;

        const describedBy: string[] = [];
        if (description) describedBy.push(descriptionId);
        if (errorMessage) describedBy.push(errorId);

        const handleTextChange = (nextText: string) => {
          // Na hora repetida do horário de verão, regravar o mesmo texto trocaria o instante.
          if (nextText === text) return;
          field.onChange(toInstantValue(nextText, timeZone));
        };

        return (
          <Field data-invalid={isInvalid} data-disabled={isDisabled}>
            <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
            <DateInput
              {...inputProps}
              ref={field.ref}
              name={field.name}
              id={inputId}
              text={text}
              mask={DATE_TIME_MASK}
              selectedDay={selectedDay}
              timeZone={timeZone}
              placeholder={placeholder}
              disabled={isDisabled}
              aria-invalid={isInvalid}
              aria-describedby={describedBy.join(" ") || undefined}
              onTextChange={handleTextChange}
              onDaySelect={(day) => handleTextChange(replaceDay(text, day))}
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
