import type {
  ISafeStorage,
  ISafeStorageOptions,
  IStorageSnapshot,
} from "./safe-storage.interface";
import {
  isNewerText,
  parseStoredText,
  readText,
  toStoredText,
  writeText,
} from "./safe-storage.util";

// ui-registry: safe-storage v0.6.0
export function createSafeStorage<TValue>(
  options: ISafeStorageOptions<TValue>,
): ISafeStorage<TValue> {
  const { key, version, fallback } = options;
  const listeners = new Set<() => void>();
  // Sem isto, cada leitura devolveria um objeto novo, e o useSyncExternalStore entraria em laço.
  let snapshot: IStorageSnapshot<TValue> | null = null;
  // Só existe quando não deu para gravar: a escolha vale até a página fechar.
  let unsaved: Omit<IStorageSnapshot<TValue>, "value"> | null = null;

  const notify = () => listeners.forEach((listener) => listener());

  const write = (text: string | null) => {
    // Aba antiga, aberta antes de um deploy, não apaga o dado que a versão nova gravou.
    const isBlocked = text !== null && isNewerText(readText(key), version);
    const isSaved = !isBlocked && writeText(key, text);
    unsaved = isSaved ? null : { text };
    notify();
    return isSaved;
  };

  const handleStorage = (event: StorageEvent) => {
    // key null: outra aba chamou localStorage.clear().
    if (event.key !== key && event.key !== null) return;
    unsaved = null;
    notify();
  };

  const get = () => {
    if (typeof window === "undefined") return fallback;
    const { text } = unsaved || { text: readText(key) };
    if (!snapshot || snapshot.text !== text) {
      snapshot = { text, value: parseStoredText(text, options) };
    }
    return snapshot.value;
  };

  return {
    get,
    set: (value) => {
      const text = toStoredText(value, options);
      if (text === null) return false;
      return write(text);
    },
    remove: () => {
      write(null);
    },
    subscribe: (listener) => {
      if (listeners.size === 0) {
        window.addEventListener("storage", handleStorage);
      }
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) {
          window.removeEventListener("storage", handleStorage);
        }
      };
    },
    getServerSnapshot: () => fallback,
  };
}
