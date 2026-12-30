import {
  parseSearchWith,
  type SearchSchemaInput,
} from "@tanstack/react-router";
import type { z } from "zod";

import { parseSearch } from "@/lib/url-state";
import type { SearchSchema } from "@/lib/url-state.interface";
import { isDefaultValue, readDefault } from "@/lib/url-state.util";

import type { RouteSearchMiddleware } from "./router-search.interface";

// ui-registry: router-search v0.6.1
function parseExactValue(text: string): unknown {
  const value: unknown = JSON.parse(text);
  if (typeof value === "number" && String(value) !== text) return text;
  return value;
}

// Para o createRouter. Sem ela, uma chave de 44 dígitos em link de fora chega como 3.52e+43, e "1.50", como 1.5.
export const parseExactSearch = parseSearchWith(parseExactValue);

// O Router põe na URL todo valor que o validateSearch devolve, inclusive o padrão.
function createDefaultStripper(schema: SearchSchema): RouteSearchMiddleware {
  return ({ search, next }) => {
    const result = { ...next(search) };
    for (const [key, field] of Object.entries(schema.shape)) {
      const value = Reflect.get(result, key);
      if (isDefaultValue(value, readDefault(key, field))) {
        Reflect.deleteProperty(result, key);
      }
    }
    return result;
  };
}

// Espalhe nas opções da rota: createFileRoute("/pedidos")({ ...createRouteSearch(schema), component }).
export function createRouteSearch<TSchema extends SearchSchema>(
  schema: TSchema,
) {
  return {
    // SearchSchemaInput deixa opcional, no <Link search>, o campo que tem padrão.
    validateSearch: (
      search: z.input<TSchema> & SearchSchemaInput,
    ): z.output<TSchema> => parseSearch(schema, search),
    search: { middlewares: [createDefaultStripper(schema)] },
  };
}
