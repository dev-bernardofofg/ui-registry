"use client";

// ui-registry: form-number-field v0.4.0
import {
  type ChangeEvent,
  type ClipboardEvent,
  type KeyboardEvent,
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
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";

import { STEP_DIRECTIONS } from "./form-number-field.constant";
import type {
  IFormNumberFieldProps,
  INumberDraft,
  NumberValue,
} from "./form-number-field.interface";
import {
  formatNumber,
  isWholeTextInput,
  parseNumber,
  stepNumber,
  toInputMode,
  toNumberEdit,
  writeInput,
} from "./form-number-field.util";

export function FormNumberField<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, NumberValue>,
  TTransformedValues,
>({
  control,
  name,
  label,
  description,
  disabled,
  min,
  max,
  decimals = 0,
  suffix,
  ...inputProps
}: IFormNumberFieldProps<TFieldValues, TName, TTransformedValues>) {
  const inputId = useId();
  const descriptionId = `${inputId}-description`;
  const errorId = `${inputId}-error`;
  const suffixId = `${inputId}-suffix`;
  // Guarda o que o número não guarda durante a digitação: "1," e "-".
  const [draft, setDraft] = useState<INumberDraft | null>(null);
  const allowsNegative = min !== undefined && min < 0;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const isDisabled = Boolean(disabled || field.disabled);
        const errorMessage = fieldState.error?.message;
        const describedBy: string[] = [];
        if (suffix) describedBy.push(suffixId);
        if (description) describedBy.push(descriptionId);
        if (errorMessage) describedBy.push(errorId);

        const value: NumberValue = field.value;
        let displayText = formatNumber(value, decimals);
        // Se o valor mudou por fora, com setValue() ou reset(), o rascunho não vale mais.
        if (draft && draft.value === value) displayText = draft.text;

        const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
          const input = event.target;
          const edit = toNumberEdit({
            text: input.value,
            previousText: displayText,
            isWholeText: isWholeTextInput(event.nativeEvent),
            decimals,
            allowsNegative,
            suffix,
          });
          if (!edit) {
            writeInput(input, displayText);
            return;
          }
          writeInput(input, edit.text);
          setDraft(edit);
          field.onChange(edit.value);
        };

        const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
          event.preventDefault();
          if (event.currentTarget.readOnly) return;
          const amount = parseNumber(event.clipboardData.getData("text"), {
            decimals,
            allowsNegative,
            suffix,
          });
          if (amount === null) return;
          setDraft(null);
          field.onChange(amount);
        };

        const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
          // Enter envia, e um reset() para o mesmo valor não apagaria "5," nem "-".
          if (event.key === "Enter") setDraft(null);
          const direction = STEP_DIRECTIONS[event.key];
          const hasModifier =
            event.shiftKey || event.ctrlKey || event.altKey || event.metaKey;
          if (!direction || hasModifier || event.currentTarget.readOnly) return;
          event.preventDefault();
          setDraft(null);
          field.onChange(stepNumber({ value, direction, decimals, min, max }));
        };

        const handleBlur = () => {
          setDraft(null);
          field.onBlur();
        };

        const controlProps = {
          ...inputProps,
          ...field,
          value: displayText,
          onChange: handleChange,
          onPaste: handlePaste,
          onKeyDown: handleKeyDown,
          onBlur: handleBlur,
          id: inputId,
          // type="number" aceita "e", muda com a rolagem e devolve vazio para texto inválido.
          type: "text",
          inputMode: toInputMode({ decimals, allowsNegative }),
          disabled: isDisabled,
          "aria-invalid": fieldState.invalid,
          "aria-describedby": describedBy.join(" ") || undefined,
        };

        return (
          <Field data-invalid={fieldState.invalid} data-disabled={isDisabled}>
            <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
            {suffix ? (
              <InputGroup data-disabled={isDisabled}>
                <InputGroupInput {...controlProps} />
                <InputGroupAddon align="inline-end">
                  <InputGroupText id={suffixId}>{suffix}</InputGroupText>
                </InputGroupAddon>
              </InputGroup>
            ) : (
              <Input {...controlProps} />
            )}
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
