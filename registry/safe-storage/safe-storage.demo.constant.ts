import { createSafeStorage } from "@/lib/safe-storage";

import { listPreferencesSchema } from "./safe-storage.demo.schema";

export const PREFERENCES_KEY = "ui-registry:demo:list-preferences";
export const PAGE_SIZE_STEP = 10;

export const preferencesStorage = createSafeStorage({
  key: PREFERENCES_KEY,
  version: 2,
  schema: listPreferencesSchema,
  fallback: { density: "comfortable", pageSize: 10 },
  // A versão 1 guardava só a densidade, em texto.
  migrate: (value, version) => {
    if (version === 1) return { density: value, pageSize: 20 };
    return value;
  },
});
