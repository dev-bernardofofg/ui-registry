import { z } from "zod";

import {
  BOOLEAN_TEXTS,
  NUMBER_PATTERN,
  OBJECT_TYPES,
  PAGE_KEY,
  WRAPPERS,
} from "./url-state.constant";
import type { SearchSource } from "./url-state.interface";

// ui-registry: url-state v0.6.0
function unwrap(field: z.core.$ZodType): z.core.$ZodType {
  for (const Wrapper of WRAPPERS) {
    if (field instanceof Wrapper) return unwrap(field._zod.def.innerType);
  }
  return field;
}

// A URL guarda o valor já convertido, que voltaria a passar pela conversão a cada leitura.
function hasConversion(field: z.core.$ZodType): boolean {
  const inner = unwrap(field);
  if (inner instanceof z.core.$ZodArray) {
    return hasConversion(inner._zod.def.element);
  }
  if (inner instanceof z.core.$ZodUnion) {
    return inner._zod.def.options.some(hasConversion);
  }
  return (
    inner instanceof z.core.$ZodPipe || inner instanceof z.core.$ZodTransform
  );
}

// Viraria "[object Object]" na URL, e voltaria como o padrão.
function hasObject(field: z.core.$ZodType): boolean {
  const inner = unwrap(field);
  if (inner instanceof z.core.$ZodArray) {
    return hasObject(inner._zod.def.element);
  }
  if (inner instanceof z.core.$ZodUnion) {
    return inner._zod.def.options.some(hasObject);
  }
  return OBJECT_TYPES.some((ObjectType) => inner instanceof ObjectType);
}

// O .catch() aceita null e devolve outro valor: só conta quem devolve null.
function acceptsNull(field: z.core.$ZodType) {
  const result = z.safeParse(field, null);
  return result.success && result.data === null;
}

function toText(value: unknown) {
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

// Lista vazia é um texto vazio: sem isto, ela voltaria a ser o padrão.
export function toTexts(value: unknown): string[] {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) return [toText(value)];
  if (value.length === 0) return [""];
  return value.map(toText);
}

export function readTexts(source: SearchSource, key: string) {
  if (source instanceof URLSearchParams) return source.getAll(key);
  return toTexts(source[key]);
}

// O valor que o campo aceita para este texto, ou undefined.
function readText(field: z.core.$ZodType, text: string) {
  const boolean = BOOLEAN_TEXTS.get(text);
  if (boolean !== undefined) {
    const { data } = z.safeParse(field, boolean);
    if (typeof data === "boolean") return boolean;
  }
  const asText = z.safeParse(field, text);
  // z.coerce.number() lê "" como 0.
  if (asText.success && (text || typeof asText.data === "string")) return text;
  const number = Number(text);
  // 1e+21 é como o próprio JavaScript escreve o número. 1e5, escrito à mão, não é.
  if (!NUMBER_PATTERN.test(text) && String(number) !== text) return undefined;
  if (z.safeParse(field, number).success) return number;
  return undefined;
}

export function readField(field: z.core.$ZodType, texts: string[]) {
  const inner = unwrap(field);
  if (!(inner instanceof z.core.$ZodArray)) {
    const [text] = texts;
    if (text === undefined) return undefined;
    return readText(inner, text);
  }
  if (texts.length === 1 && texts[0] === "") return [];
  const element = unwrap(inner._zod.def.element);
  const values = texts
    .map((text) => readText(element, text))
    .filter((value) => value !== undefined);
  if (values.length === 0) return undefined;
  return values;
}

export function readDefault(key: string, field: z.core.$ZodType) {
  if (hasConversion(field)) {
    throw new Error(
      `O campo "${key}" do schema da URL não pode ter transform, preprocess, pipe nem stringbool: a conversão se repetiria a cada leitura. Converta depois do parseSearch.`,
    );
  }
  if (hasObject(field)) {
    throw new Error(
      `O campo "${key}" do schema da URL é um objeto, que não cabe na URL. Separe em campos, como sortBy e isDesc.`,
    );
  }
  const result = z.safeParse(field, undefined);
  if (!result.success) {
    throw new Error(
      `O campo "${key}" do schema da URL precisa de .default() ou .optional().`,
    );
  }
  const { data } = result;
  if (data !== null && data !== undefined && acceptsNull(field)) {
    throw new Error(
      `O campo "${key}" do schema da URL aceita null e tem outro padrão: null voltaria como o padrão. Use um valor próprio, como "all".`,
    );
  }
  return data;
}

export function isDefaultValue(value: unknown, defaultValue: unknown) {
  const text = JSON.stringify(toTexts(value));
  const defaultTexts = toTexts(defaultValue);
  // Campo sem padrão: "" e [] querem dizer sem filtro, e não "?q=".
  if (defaultTexts.length === 0 && text === '[""]') return true;
  return text === JSON.stringify(defaultTexts);
}

export function toParams(source: SearchSource) {
  const params = new URLSearchParams();
  if (source instanceof URLSearchParams) {
    source.forEach((text, key) => params.append(key, text));
    return params;
  }
  for (const key of Object.keys(source)) {
    toTexts(source[key]).forEach((text) => params.append(key, text));
  }
  return params;
}

// Filtro, ordem ou tamanho novo na página 9 abriria uma lista vazia.
export function mergeSearch(current: object, patch: object) {
  const next: Record<string, unknown> = { ...current, ...patch };
  if (!(PAGE_KEY in patch)) delete next[PAGE_KEY];
  return next;
}

// Só o clique de página cria registro no histórico: Voltar anda pelas páginas, e não por cada filtro.
export const isHistoryReplaced = (patch: object) => !(PAGE_KEY in patch);
