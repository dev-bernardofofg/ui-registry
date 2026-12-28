import { z } from "zod";

export const eventFormSchema = z
  .object({
    title: z.string().trim().min(1, "Informe o título"),
    email: z.email("E-mail inválido"),
    category: z.string().min(1, "Escolha a categoria"),
    startsAt: z.string(),
    endsAt: z.string(),
    guests: z.array(
      z.object({ name: z.string().trim().min(1, "Informe o nome") }),
    ),
    acceptsTerms: z.boolean().pipe(z.literal(true, "Aceite os termos")),
  })
  // Sem `path` de propósito: o erro não é de um campo só.
  .refine(({ startsAt, endsAt }) => endsAt >= startsAt, {
    message: "O evento termina antes de começar",
  });
