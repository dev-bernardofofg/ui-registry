import type { IStateFormat, IStoredState } from "./persisted-store.interface";
import { storedStateSchema } from "./persisted-store.schema";

// ui-registry: persisted-store v0.6.0
export const keepStored = (value: unknown) => value;

// Campo por campo: campo novo ou inválido fica com o padrão, e os outros continuam como a pessoa deixou.
export function restoreState<TState extends object>(
  stored: IStoredState,
  { schema, defaults }: IStateFormat<TState>,
): TState {
  const state = new Map<string, unknown>(Object.entries(defaults));
  for (const [field, fieldSchema] of Object.entries(schema.shape)) {
    if (!(field in stored)) continue;
    const result = fieldSchema.safeParse(stored[field]);
    if (result.success) state.set(field, result.data);
  }
  const result = schema.safeParse(Object.fromEntries(state));
  if (!result.success) return defaults;
  return result.data;
}

// null quando o valor não voltaria igual ao ler: Date, Map, NaN, ou undefined em campo com padrão.
export function toStoredState<TState extends object>(
  state: TState,
  { schema, defaults }: IStateFormat<TState>,
): IStoredState | null {
  try {
    const stored = storedStateSchema.parse(JSON.parse(JSON.stringify(state)));
    const isLosingField = Object.entries(defaults).some(
      ([field, value]) => value !== undefined && !(field in stored),
    );
    if (isLosingField || !schema.safeParse(stored).success) return null;
    return stored;
  } catch {
    return null;
  }
}
