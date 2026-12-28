import { z } from "zod";

export const checkboxFormSchema = z.object({
  // A entrada é boolean, para aceitar false em defaultValues. A saída é true.
  terms: z.boolean().pipe(z.literal(true, "Aceite os termos para continuar")),
  contact: z.object({ news: z.boolean().optional() }),
  note: z.string(),
});
