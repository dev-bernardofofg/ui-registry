import { z } from "zod";

export const ordersSearchSchema = z.object({
  q: z.string().default(""),
  page: z.number().int().min(1).default(1),
  status: z.enum(["all", "paid", "late"]).default("all"),
});
