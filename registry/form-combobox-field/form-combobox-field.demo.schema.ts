import { z } from "zod";

export const comboboxFormSchema = z.object({
  origin: z.string().min(1, "Escolha a origem"),
  address: z.object({ city: z.string().min(1, "Escolha o destino") }),
});
