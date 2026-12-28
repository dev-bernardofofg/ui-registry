import { z } from "zod";

export const orderFormSchema = z.object({
  customer: z.string().trim().min(1, "Informe o cliente"),
  items: z
    .array(
      z.object({
        id: z.string(),
        product: z.string().trim().min(1, "Informe o produto"),
        quantity: z
          .number()
          .nullable()
          .pipe(z.number("Informe a quantidade").min(1, "Informe ao menos 1")),
      }),
    )
    .min(1, "Adicione ao menos um produto")
    .refine(
      (items) =>
        new Set(items.map(({ product }) => product)).size === items.length,
      "Há produto repetido",
    ),
  notes: z.string().trim().min(1, "Escreva a observação"),
});

export const kitFormSchema = z.object({
  kits: z.array(
    z.object({
      name: z.string().min(1, "Informe o nome do kit"),
      parts: z.array(z.object({ code: z.string().min(1, "Informe a peça") })),
    }),
  ),
});
