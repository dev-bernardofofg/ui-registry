"use client";

// ui-registry: safe-storage v0.6.1
import { useSyncExternalStore } from "react";

import type { ISafeStorage } from "@/lib/safe-storage.interface";

export const useSafeStorage = <TValue>(storage: ISafeStorage<TValue>) =>
  useSyncExternalStore(
    storage.subscribe,
    storage.get,
    storage.getServerSnapshot,
  );
