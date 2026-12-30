import type { FieldPath, FieldValues } from "react-hook-form";

import { DEFAULT_ERROR_MESSAGE } from "@/lib/api-client.constant";
import { toApiError } from "@/lib/api-client.error";
import { isAbortError } from "@/lib/api-client.util";

import { SERVER_ERROR_TYPE } from "./form-server-errors.constant";
import type { IApplyServerErrorsInput } from "./form-server-errors.interface";
import {
  isNavigationSignal,
  joinMessages,
  sortServerErrors,
} from "./form-server-errors.util";

// ui-registry: form-server-errors v0.6.1
// Devolve os campos marcados, na ordem da tela.
export function applyServerErrors<TFieldValues extends FieldValues>({
  error,
  setError,
  getValues,
  fields,
  fallback = DEFAULT_ERROR_MESSAGE,
}: IApplyServerErrorsInput<TFieldValues>): FieldPath<TFieldValues>[] {
  // Engolir isto deixaria a pessoa na tela, com uma falha que não houve.
  if (isNavigationSignal(error)) throw error;
  // Quem cancelou não quer ver uma falha.
  if (isAbortError(error)) return [];

  const { message, fieldErrors = {} } = toApiError(error);
  const { placed, unplaced } = sortServerErrors<TFieldValues>({
    fieldErrors,
    fields,
    values: getValues(),
  });

  // Com tudo no lugar, "Confira os dados" não diz nada a mais.
  if (placed.length === 0 || unplaced.length > 0) {
    let generalMessage = message;
    if (message === DEFAULT_ERROR_MESSAGE) generalMessage = fallback;
    setError("root", {
      type: SERVER_ERROR_TYPE,
      message: joinMessages([generalMessage, ...unplaced]),
    });
  }
  placed.forEach(({ name, message: fieldMessage }, index) => {
    setError(
      name,
      { type: SERVER_ERROR_TYPE, message: fieldMessage },
      { shouldFocus: index === 0 },
    );
  });
  return placed.map(({ name }) => name);
}
