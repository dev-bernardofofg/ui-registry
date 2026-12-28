import { z } from "zod";

export const ordersSearchSchema = z.object({
  search: z.string().default(""),
  status: z.string().default(""),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(100).default(10),
  sortBy: z.string().default(""),
  isDesc: z.boolean().default(false),
});
