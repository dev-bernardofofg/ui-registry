import { create } from "zustand";

import { createSafeStorage } from "@/lib/safe-storage";

import type { IPersistedStoreOptions } from "./persisted-store.interface";
import { storedStateSchema } from "./persisted-store.schema";
import {
  keepStored,
  restoreState,
  toStoredState,
} from "./persisted-store.util";

// ui-registry: persisted-store v0.3.0
export function createPersistedStore<TState extends object>(
  options: IPersistedStoreOptions<TState>,
) {
  const {
    name,
    version,
    defaults,
    migrate = keepStored,
    onSaveError,
  } = options;
  // O estado inicial é sempre o padrão: o Zustand usa ele no HTML do servidor e na hidratação.
  const store = create<TState>()(() => defaults);
  if (typeof window === "undefined") return store;

  const storage = createSafeStorage({
    key: name,
    version,
    schema: storedStateSchema,
    fallback: {},
    migrate,
  });
  let isLoading = false;
  let isSaving = false;

  const load = () => {
    isLoading = true;
    store.setState(restoreState(storage.get(), options), true);
    isLoading = false;
  };

  const save = (state: TState) => {
    const stored = toStoredState(state, options);
    if (!stored) return false;
    isSaving = true;
    const isSaved = storage.set(stored);
    isSaving = false;
    return isSaved;
  };

  store.subscribe((state) => {
    // Desliga aqui, e não só em load: outro ouvinte pode mudar o estado na mesma volta, e essa mudança tem de ser gravada.
    if (isLoading) {
      isLoading = false;
      return;
    }
    if (!save(state) && onSaveError) queueMicrotask(onSaveError);
  });
  storage.subscribe(() => {
    if (!isSaving) load();
  });
  load();

  return store;
}
