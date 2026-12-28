import { z } from "zod";

import { MAX_PERCENT, MAX_QUANTITY } from "./form-number-field.demo.constant";

export const numberFormSchema = z.object({
  quantity: z
    .number()
    .nullable()
    .pipe(
      z
        .number("Informe a quantidade")
        .min(1, "Informe ao menos 1")
        .max(MAX_QUANTITY, `Informe até ${MAX_QUANTITY}`),
    ),
  discount: z
    .number()
    .max(MAX_PERCENT, `Informe até ${MAX_PERCENT}%`)
    .nullable(),
});
