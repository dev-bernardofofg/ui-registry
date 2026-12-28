import { z } from "zod";

export const switchFormSchema = z.object({
  isBackedUp: z
    .boolean()
    .refine((value) => value, "Ligue a cópia para continuar"),
  note: z.string(),
});
