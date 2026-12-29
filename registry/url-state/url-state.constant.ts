import { z } from "zod";

// ui-registry: url-state v0.6.0
export const PAGE_KEY = "page";

export const NUMBER_PATTERN = /^-?\d+(?:\.\d+)?$/;

// Boolean("false") é true: o texto vira booleano antes de chegar ao schema.
export const BOOLEAN_TEXTS = new Map([
  ["true", true],
  ["1", true],
  ["false", false],
  ["0", false],
]);

// Só embrulham o campo. O .catch() aceitaria qualquer texto e esconderia o valor certo.
export const WRAPPERS = [
  z.core.$ZodOptional,
  z.core.$ZodNullable,
  z.core.$ZodDefault,
  z.core.$ZodPrefault,
  z.core.$ZodCatch,
  z.core.$ZodReadonly,
  z.core.$ZodNonOptional,
];

export const OBJECT_TYPES = [
  z.core.$ZodObject,
  z.core.$ZodRecord,
  z.core.$ZodMap,
  z.core.$ZodSet,
  z.core.$ZodTuple,
];
