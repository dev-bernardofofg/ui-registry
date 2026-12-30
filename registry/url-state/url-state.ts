import { z } from "zod";

import type { SearchSchema, SearchSource } from "./url-state.interface";
import {
  isDefaultValue,
  mergeSearch,
  readDefault,
  readField,
  readTexts,
  toParams,
  toTexts,
} from "./url-state.util";

// ui-registry: url-state v0.6.1
export function parseSearch<TSchema extends SearchSchema>(
  schema: TSchema,
  params: SearchSource,
): z.output<TSchema> {
  const values: Record<string, unknown> = {};
  for (const [key, field] of Object.entries(schema.shape)) {
    values[key] = readDefault(key, field);
    const value = readField(field, readTexts(params, key));
    if (value === undefined) continue;
    const result = z.safeParse(field, value);
    if (result.success) values[key] = result.data;
  }
  // Cada campo já saiu do próprio schema.
  return values as z.output<TSchema>;
}

// Devolve "?page=2", ou "" quando tudo está no padrão.
export function toSearch<TSchema extends SearchSchema>(
  schema: TSchema,
  values: z.output<TSchema>,
  current: SearchSource = {},
) {
  const params = toParams(current);
  const entries: Record<string, unknown> = values;
  for (const [key, field] of Object.entries(schema.shape)) {
    params.delete(key);
    const value = entries[key];
    if (isDefaultValue(value, readDefault(key, field))) continue;
    toTexts(value).forEach((text) => params.append(key, text));
  }
  const search = params.toString();
  if (!search) return "";
  return `?${search}`;
}

// Muda só os campos de patch. Sem page no patch, volta à página 1.
export const patchSearch = <TSchema extends SearchSchema>(
  schema: TSchema,
  patch: Partial<z.output<TSchema>>,
  current: SearchSource,
) =>
  toSearch(
    schema,
    parseSearch(schema, mergeSearch(parseSearch(schema, current), patch)),
    current,
  );
