"use client";

// ui-registry: form-date-range-field v0.5.0
import { cn } from "cn";
import { useId } from "react";
import {
  Controller,
  type FieldPathByValue,
  type FieldValues,
} from "react-hook-form";

import { PeriodFilter } from "@/components/period-filter/period-filter";
import { EMPTY_PERIOD } from "@/components/period-filter/period-filter.constant";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";

import type {
  DayRangeValue,
  IFormDateRangeFieldProps,
} from "./form-date-range-field.interface";
import { readRangeMessage } from "./form-date-range-field.util";

export function FormDateRangeField<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, DayRangeValue>,
  TTransformedValues,
>({
  control,
  name,
  label,
  description,
  disabled,
  presets = [],
  className,
  ...filterProps
}: IFormDateRangeFieldProps<TFieldValues, TName, TTransformedValues>) {
  const buttonId = useId();
  const labelId = `${buttonId}-label`;
  const descriptionId = `${buttonId}-description`;
  const errorId = `${buttonId}-error`;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const isDisabled = Boolean(disabled || field.disabled);
        const value: DayRangeValue = field.value;
        const errorMessage = readRangeMessage(fieldState.error);
        const describedBy: string[] = [];
        if (description) describedBy.push(descriptionId);
        if (errorMessage) describedBy.push(errorId);

        return (
          <Field data-invalid={fieldState.invalid} data-disabled={isDisabled}>
            <FieldLabel id={labelId} htmlFor={buttonId}>
              {label}
            </FieldLabel>
            <PeriodFilter
              {...filterProps}
              ref={field.ref}
              name={field.name}
              id={buttonId}
              value={value || EMPTY_PERIOD}
              onChange={field.onChange}
              onBlur={field.onBlur}
              presets={presets}
              disabled={isDisabled}
              className={cn("w-full", className)}
              aria-labelledby={labelId}
              aria-invalid={fieldState.invalid}
              aria-describedby={describedBy.join(" ") || undefined}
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
