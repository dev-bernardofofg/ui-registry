import { z } from "zod";

export const selectFormSchema = z.object({
  state: z.string().min(1, "Escolha o estado de origem"),
  note: z.string(),
});
