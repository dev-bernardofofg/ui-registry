import { z } from "zod";

export const demoSearchSchema = z.object({
  page: z.number().int().min(1).default(1),
  status: z.enum(["all", "paid", "late"]).default("all"),
  city: z.string().default(""),
  onlyGift: z.boolean().default(false),
  from: z.iso.date().or(z.literal("")).default(""),
  to: z.iso.date().or(z.literal("")).default(""),
});
