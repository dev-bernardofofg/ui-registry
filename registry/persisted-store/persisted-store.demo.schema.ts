import { z } from "zod";

export const orderViewSchema = z.object({
  density: z.enum(["comfortable", "compact"]),
  pageSize: z.number().int().positive(),
  hiddenColumns: z.array(z.string()),
});

export const firstOrderViewSchema = z.object({
  isCompact: z.boolean(),
  pageSize: z.number(),
});
