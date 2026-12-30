import type { IMergeInput } from "./use-form-query-sync.interface";

// ui-registry: form-query-sync v0.6.1
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (!isRecord(value)) return false;
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

export function isSameValue(first: unknown, second: unknown): boolean {
  if (Object.is(first, second)) return true;
  if (Array.isArray(first) && Array.isArray(second)) {
    return (
      first.length === second.length &&
      first.every((item, index) => isSameValue(item, second[index]))
    );
  }
  if (!isRecord(first) || !isRecord(second)) return false;
  if (Object.getPrototypeOf(first) !== Object.getPrototypeOf(second)) {
    return false;
  }
  // Date e classe de valor: instância nova a cada renderização não é uma mudança.
  const firstContent = first.valueOf();
  if (firstContent !== first)
    return isSameValue(firstContent, second.valueOf());
  const keys = new Set([...Object.keys(first), ...Object.keys(second)]);
  // File e Map não mostram o conteúdo: só o mesmo objeto é igual.
  if (keys.size === 0) return isPlainObject(first);
  return [...keys].every((key) => isSameValue(first[key], second[key]));
}

// Campo a campo, também dentro de objeto. Lista é uma coisa só: misturar linhas de duas versões
// juntaria dados de registros diferentes.
export function mergeServerValue({
  current,
  initial,
  server,
}: IMergeInput): unknown {
  if (isSameValue(current, initial)) return server;
  if (
    !isPlainObject(current) ||
    !isPlainObject(initial) ||
    !isPlainObject(server)
  ) {
    return current;
  }
  const merged = { ...current };
  for (const key of Object.keys(server)) {
    merged[key] = mergeServerValue({
      current: current[key],
      initial: initial[key],
      server: server[key],
    });
  }
  return merged;
}
