import { z } from "zod";

export const clientSchema = z.object({
  id: z.number(),
  name: z.string(),
  status: z.enum(["active", "blocked"]),
});

export const clientFiltersSchema = z.object({
  status: z.enum(["active", "blocked"]).optional(),
});

export const clientInputSchema = clientSchema.omit({ id: true });
