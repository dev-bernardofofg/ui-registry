"use client";

// ui-registry: form-otp-field v0.4.0
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { type ClipboardEvent, type KeyboardEvent, useId } from "react";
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
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";

import { DEFAULT_OTP_LENGTH } from "./form-otp-field.constant";
import type { IFormOtpFieldProps } from "./form-otp-field.interface";
import { isNewCode, toCode } from "./form-otp-field.util";

export function FormOtpField<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, string | undefined>,
  TTransformedValues,
>({
  control,
  name,
  label,
  description,
  length = DEFAULT_OTP_LENGTH,
  onComplete,
  disabled,
}: IFormOtpFieldProps<TFieldValues, TName, TTransformedValues>) {
  const inputId = useId();
  const descriptionId = `${inputId}-description`;
  const errorId = `${inputId}-error`;
  const slots = Array.from({ length }, (_, slot) => slot);

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState, formState }) => {
        const code: string = field.value || "";
        const isDisabled = Boolean(disabled || field.disabled);
        // Trava em vez de desabilitar: desabilitado, o campo perderia o foco.
        const isLocked = formState.isSubmitting;
        const errorMessage = fieldState.error?.message;
        const describedBy: string[] = [];
        if (description) describedBy.push(descriptionId);
        if (errorMessage) describedBy.push(errorId);

        const handleChange = (nextCode: string) => {
          if (isLocked) return;
          field.onChange(nextCode);
          // O onComplete do input-otp também dispara com reset() e setValue().
          if (isNewCode({ code, nextCode, length })) onComplete?.(nextCode);
        };

        // Enter logo depois do último número enviaria de novo o que onComplete já enviou.
        const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
          if (isLocked && event.key === "Enter") event.preventDefault();
        };

        const handlePasteCapture = (
          event: ClipboardEvent<HTMLInputElement>,
        ) => {
          // O input-otp cola mesmo com readOnly.
          if (isLocked) {
            event.preventDefault();
            event.stopPropagation();
            return;
          }
          // Ele cola a partir do cursor: sobre 111111, o código novo viraria 111119.
          const pasted = toCode(event.clipboardData.getData("text/plain"));
          if (pasted.length >= length) event.currentTarget.select();
        };

        return (
          <Field data-invalid={fieldState.invalid} data-disabled={isDisabled}>
            <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
            <InputOTP
              {...field}
              value={code}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              onPasteCapture={handlePasteCapture}
              id={inputId}
              maxLength={length}
              pattern={REGEXP_ONLY_DIGITS}
              pasteTransformer={toCode}
              inputMode="numeric"
              autoComplete="one-time-code"
              readOnly={isLocked}
              disabled={isDisabled}
              aria-invalid={fieldState.invalid}
              aria-describedby={describedBy.join(" ") || undefined}
            >
              <InputOTPGroup>
                {slots.map((slot) => (
                  <InputOTPSlot
                    key={slot}
                    index={slot}
                    aria-invalid={fieldState.invalid}
                  />
                ))}
              </InputOTPGroup>
            </InputOTP>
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
