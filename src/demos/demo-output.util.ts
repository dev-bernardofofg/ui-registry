import { UNDEFINED_TEXT } from "./demo.constant";

// O JSON apaga undefined e mostra File como {}: os dois são erro comum de campo.
function toVisibleValue(_key: string, value: unknown) {
  if (value === undefined) return UNDEFINED_TEXT;
  if (value instanceof File) {
    return { name: value.name, type: value.type, size: value.size };
  }
  return value;
}

export const toOutputText = (value: unknown) =>
  JSON.stringify(value, toVisibleValue, 2);
