import { z } from "zod";

import { STATUS_VALUES } from "./url-state.demo.constant";

export const demoSearchSchema = z.object({
  q: z.string().default(""),
  page: z.number().int().min(1).default(1),
  status: z.array(z.enum(STATUS_VALUES)).default([]),
  late: z.boolean().default(false),
  from: z.iso.date().optional(),
});
