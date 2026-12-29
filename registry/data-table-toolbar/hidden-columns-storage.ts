import { z } from "zod";

import { HIDDEN_COLUMNS_VERSION } from "@/components/data-table-toolbar/data-table-toolbar.constant";
import { createSafeStorage } from "@/lib/safe-storage";

// ui-registry: data-table-toolbar v0.6.0
export const createHiddenColumnsStorage = (key: string) =>
  createSafeStorage<string[]>({
    key,
    version: HIDDEN_COLUMNS_VERSION,
    schema: z.array(z.string()),
    fallback: [],
  });
