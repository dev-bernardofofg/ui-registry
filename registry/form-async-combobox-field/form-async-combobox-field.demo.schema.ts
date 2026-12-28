import { z } from "zod";

export const asyncFormSchema = z.object({
  customerId: z.string().min(1, "Escolha o cliente"),
  items: z.array(
    z.object({ sellerId: z.string().min(1, "Escolha o vendedor") }),
  ),
});
