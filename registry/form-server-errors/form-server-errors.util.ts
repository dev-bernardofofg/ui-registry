import { type FieldPath, type FieldValues, get } from "react-hook-form";

import {
  compareFieldNames,
  findFieldPattern,
  normalizeFieldName,
} from "@/lib/field-pattern.util";

import {
  NEXT_DIGEST_PREFIX,
  ROW_PREFIX_PATTERN,
  SENTENCE_END_PATTERN,
} from "./form-server-errors.constant";
import type {
  ISortedServerErrors,
  ISortServerErrorsInput,
} from "./form-server-errors.interface";

// No Next.js, redirect() e notFound() em uma server action chegam aqui como erro.
export function isNavigationSignal(error: unknown) {
  if (typeof error !== "object" || error === null) return false;
  if (!("digest" in error) || typeof error.digest !== "string") return false;
  return error.digest.startsWith(NEXT_DIGEST_PREFIX);
}

// ui-registry: form-server-errors v0.6.1
const isFieldOnScreen = <TFieldValues extends FieldValues>(
  fields: readonly string[],
  name: string,
): name is FieldPath<TFieldValues> =>
  findFieldPattern(fields, name) !== undefined;

// "items.2.name" casa com "items.*.name" também quando a tela só tem duas linhas: a API conta a
// partir de 1, ou a linha já foi removida.
function hasRows(values: unknown, name: string) {
  const prefixes = [...name.matchAll(ROW_PREFIX_PATTERN)].map(
    ({ index, 0: row }) => name.slice(0, index + row.length),
  );
  return prefixes.every((prefix) => get(values, prefix) !== undefined);
}

export function sortServerErrors<TFieldValues extends FieldValues>({
  fieldErrors,
  fields,
  values,
}: ISortServerErrorsInput) {
  const sorted: ISortedServerErrors<TFieldValues> = {
    placed: [],
    unplaced: [],
  };
  for (const [rawName, message] of Object.entries(fieldErrors)) {
    const name = normalizeFieldName(rawName);
    if (isFieldOnScreen<TFieldValues>(fields, name) && hasRows(values, name)) {
      sorted.placed.push({ name, message });
    } else {
      sorted.unplaced.push(message);
    }
  }
  sorted.placed.sort((first, second) =>
    compareFieldNames(fields, first.name, second.name),
  );
  return sorted;
}

// Junta frases sem repetir: "Confira os dados. CEP inválido."
export function joinMessages(messages: readonly string[]) {
  const sentences = [...new Set(messages)].filter(Boolean);
  if (sentences.length < 2) return sentences.join("");
  return sentences
    .map((text) => (SENTENCE_END_PATTERN.test(text) ? text : `${text}.`))
    .join(" ");
}
