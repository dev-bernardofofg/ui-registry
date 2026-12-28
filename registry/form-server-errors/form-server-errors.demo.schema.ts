import { z } from "zod";

export const orderFormSchema = z.object({
  customer: z.string().trim().min(1, "Informe o cliente"),
  email: z.email("E-mail inválido"),
  items: z.array(z.object({ product: z.string().min(1, "Informe o produto") })),
});
