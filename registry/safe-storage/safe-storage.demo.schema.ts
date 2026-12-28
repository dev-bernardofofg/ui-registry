import { z } from "zod";

export const listPreferencesSchema = z.object({
  density: z.enum(["comfortable", "compact"]),
  pageSize: z.number().int().positive(),
});
