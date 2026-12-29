"use client";

// ui-registry: form-password-field v0.6.0
import { cn } from "cn";
import { CheckIcon, CircleIcon, EyeIcon, EyeOffIcon } from "lucide-react";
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
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

import type { IFormPasswordFieldProps } from "./form-password-field.interface";

export function FormPasswordField<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, string | undefined>,
  TTransformedValues,
>({
  control,
  name,
  label,
  description,
  disabled,
  className,
  rules = [],
  ...inputProps
}: IFormPasswordFieldProps<TFieldValues, TName, TTransformedValues>) {
  const inputId = useId();
  const descriptionId = `${inputId}-description`;
  const rulesId = `${inputId}-rules`;
  const errorId = `${inputId}-error`;
  const [isVisible, setIsVisible] = useState(false);

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const password: string = field.value || "";
        const isDisabled = Boolean(disabled || field.disabled);
        const errorMessage = fieldState.error?.message;
        const describedBy: string[] = [];
        if (description) describedBy.push(descriptionId);
        if (rules.length > 0) describedBy.push(rulesId);
        if (errorMessage) describedBy.push(errorId);

        return (
          <Field data-invalid={fieldState.invalid} data-disabled={isDisabled}>
            <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
            <InputGroup data-disabled={isDisabled}>
              <InputGroupInput
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                {...inputProps}
                {...field}
                value={password}
                id={inputId}
                type={isVisible ? "text" : "password"}
                disabled={isDisabled}
                // O Edge põe o próprio botão de mostrar: seriam dois.
                className={cn("[&::-ms-reveal]:hidden", className)}
                aria-invalid={fieldState.invalid}
                aria-describedby={describedBy.join(" ") || undefined}
              />
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  type="button"
                  size="icon-xs"
                  disabled={isDisabled}
                  aria-label={isVisible ? "Ocultar senha" : "Mostrar senha"}
                  aria-controls={inputId}
                  onClick={() => setIsVisible(!isVisible)}
                >
                  {isVisible ? <EyeOffIcon /> : <EyeIcon />}
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            {description && (
              <FieldDescription id={descriptionId}>
                {description}
              </FieldDescription>
            )}
            {rules.length > 0 && (
              <ul id={rulesId} className="flex flex-col gap-1 text-sm">
                {rules.map((rule) => {
                  const isMet = rule.test(password);
                  return (
                    <li
                      key={rule.label}
                      className={cn(
                        "flex items-center gap-2 text-muted-foreground",
                        isMet && "text-foreground",
                      )}
                    >
                      {isMet ? (
                        <CheckIcon
                          aria-hidden
                          className="size-4 shrink-0 text-primary"
                        />
                      ) : (
                        <CircleIcon aria-hidden className="size-4 shrink-0" />
                      )}
                      <span>
                        {rule.label}
                        <span className="sr-only">
                          {isMet ? ": atendida" : ": pendente"}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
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
