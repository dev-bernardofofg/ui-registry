import type { z } from "zod";

// ui-registry: safe-storage v0.4.0
export interface ISafeStorageOptions<TValue> {
  key: string;
  version: number;
  // Entrada e saída iguais: o que transform devolve seria recusado na leitura seguinte.
  // O tsc não acusa z.coerce dentro de objeto: o campo vira unknown.
  schema: z.ZodType<TValue, TValue>;
  fallback: TValue;
  migrate?: (value: unknown, version: number) => unknown;
}

export interface ISafeStorage<TValue> {
  get: () => TValue;
  set: (value: TValue) => boolean;
  remove: () => void;
  subscribe: (listener: () => void) => () => void;
  getServerSnapshot: () => TValue;
}

export interface IStoredEntry {
  version: number;
  value: unknown;
}

export interface IStorageSnapshot<TValue> {
  text: string | null;
  value: TValue;
}
