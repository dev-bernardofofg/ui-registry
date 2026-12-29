import type { FieldErrors, FieldPath, FieldValues } from "react-hook-form";

import {
  isFieldName,
  toErrorEntries,
} from "@/components/form/form-error-summary.util";
import { compareFieldNames, isCoveredBy } from "@/lib/field-pattern.util";

// ui-registry: form-wizard v0.6.0
const ROW_PATTERN = /\.\*.*$/;

// "items.*.name" valida a lista inteira: o React Hook Form não conhece o *.
export function toTriggerNames<TFieldValues extends FieldValues>(
  fields: readonly string[],
) {
  const names = fields.map((field) => field.replace(ROW_PATTERN, ""));
  return [...new Set(names)].filter(isFieldName<TFieldValues>);
}

// O primeiro campo com erro da etapa, na ordem da tela.
export function findFirstError<TFieldValues extends FieldValues>(
  errors: FieldErrors<TFieldValues>,
  fields: readonly string[],
): FieldPath<TFieldValues> | undefined {
  const names = toErrorEntries(errors)
    .map(({ name }) => name)
    .filter(isFieldName<TFieldValues>)
    .filter((name) => isCoveredBy(fields, name));
  names.sort((first, second) => compareFieldNames(fields, first, second));
  return names[0];
}
