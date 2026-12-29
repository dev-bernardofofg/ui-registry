import type { z } from "zod";

// ui-registry: persisted-store v0.6.0
export interface IStoredState {
  [field: string]: unknown;
}

// Entrada e saída iguais: schema que transforma recusaria, ao ler, o valor que ele mesmo gravou.
export type TStateSchema<TState> = z.ZodType<TState, TState> & {
  shape: Record<string, z.ZodType>;
};

export interface IStateFormat<TState extends object> {
  schema: TStateSchema<TState>;
  defaults: TState;
}

export interface IPersistedStoreOptions<
  TState extends object,
> extends IStateFormat<TState> {
  name: string;
  version: number;
  migrate?: (value: unknown, version: number) => unknown;
  onSaveError?: () => void;
}
