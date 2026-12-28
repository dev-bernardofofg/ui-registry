import { toCents } from "@/lib/money-br";

import type { ICentsRow, ISplitFormValues } from "./money-br.demo.interface";

export const MAX_PARTS = 24;
export const SPLIT_DEFAULTS: ISplitFormValues = { total: 100, parts: 3 };

export const CENTS_ROWS: ICentsRow[] = [8.29, 1.005, -1.005, 4.35].map(
  (amount) => ({
    input: `toCents(${amount})`,
    naive: String(amount * 100),
    output: String(toCents(amount)),
  }),
);
