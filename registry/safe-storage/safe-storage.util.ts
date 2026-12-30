import { UNVERSIONED } from "./safe-storage.constant";
import type {
  ISafeStorageOptions,
  IStoredEntry,
} from "./safe-storage.interface";

// ui-registry: safe-storage v0.6.1
function isStoredEntry(data: unknown): data is IStoredEntry {
  return (
    typeof data === "object" &&
    data !== null &&
    "version" in data &&
    typeof data.version === "number" &&
    "value" in data
  );
}

function toEntry(data: unknown): IStoredEntry {
  if (isStoredEntry(data)) return data;
  return { version: UNVERSIONED, value: data };
}

// Todo texto que não dá para aproveitar vira o fallback: JSON inválido, versão sem migração, formato antigo.
export function parseStoredText<TValue>(
  text: string | null,
  { version, schema, fallback, migrate }: ISafeStorageOptions<TValue>,
) {
  if (text === null) return fallback;
  try {
    const entry = toEntry(JSON.parse(text));
    let { value } = entry;
    if (entry.version !== version) {
      if (!migrate || entry.version > version) return fallback;
      value = migrate(value, entry.version);
    }
    const result = schema.safeParse(value);
    if (!result.success) return fallback;
    return result.data;
  } catch {
    return fallback;
  }
}

// null: o valor não passa no schema, ou não voltaria do JSON (Date, undefined, BigInt, ciclo).
export function toStoredText<TValue>(
  value: TValue,
  { version, schema }: ISafeStorageOptions<TValue>,
) {
  try {
    if (!schema.safeParse(value).success) return null;
    const text = JSON.stringify({ version, value });
    const entry: unknown = JSON.parse(text);
    if (!isStoredEntry(entry)) return null;
    return schema.safeParse(entry.value).success ? text : null;
  } catch {
    return null;
  }
}

export function isNewerText(text: string | null, version: number) {
  if (text === null) return false;
  try {
    return toEntry(JSON.parse(text)).version > version;
  } catch {
    return false;
  }
}

export function readText(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

// null apaga. Devolve false com a cota cheia ou o armazenamento bloqueado.
export function writeText(key: string, text: string | null) {
  try {
    if (text === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, text);
    return true;
  } catch {
    return false;
  }
}
