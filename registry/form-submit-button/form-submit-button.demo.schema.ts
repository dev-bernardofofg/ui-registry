import { z } from "zod";

export const nameFormSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome"),
});
