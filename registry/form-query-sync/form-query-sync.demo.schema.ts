import { z } from "zod";

export const customerFormSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome"),
  phone: z.string().min(1, "Informe o telefone"),
  address: z.object({ city: z.string(), district: z.string() }),
  contacts: z.array(z.object({ name: z.string() })),
});
