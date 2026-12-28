import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field";
import { RadioGroupItem } from "@/components/ui/radio-group";

import type { IFormRadioOptionProps } from "./form-radio-group-field.interface";

// ui-registry: form-radio-group-field v0.4.0
export function FormRadioOption({
  id,
  option,
  variant,
  isInvalid,
  isDisabled,
}: IFormRadioOptionProps) {
  const { label, value, description } = option;
  const labelId = `${id}-label`;
  const descriptionId = `${id}-description`;
  const isCard = variant === "card";

  const radio = (
    <RadioGroupItem
      id={id}
      value={value}
      disabled={isDisabled}
      aria-invalid={isInvalid}
      // Sem ele, o nome da opção em cartão seria o texto inteiro do cartão.
      aria-labelledby={labelId}
      aria-describedby={description ? descriptionId : undefined}
    />
  );
  const optionDescription = description && (
    <FieldDescription id={descriptionId}>{description}</FieldDescription>
  );

  if (isCard) {
    return (
      <FieldLabel htmlFor={id}>
        <Field
          orientation="horizontal"
          data-invalid={isInvalid}
          data-disabled={isDisabled}
        >
          <FieldContent>
            <FieldTitle id={labelId}>{label}</FieldTitle>
            {optionDescription}
          </FieldContent>
          {radio}
        </Field>
      </FieldLabel>
    );
  }

  return (
    <Field
      orientation="horizontal"
      data-invalid={isInvalid}
      data-disabled={isDisabled}
    >
      {radio}
      <FieldContent>
        <FieldLabel htmlFor={id} id={labelId}>
          {label}
        </FieldLabel>
        {optionDescription}
      </FieldContent>
    </Field>
  );
}
