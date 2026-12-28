import { z } from "zod";

import { PLAN_VALUES } from "./form-radio-group-field.demo.constant";

export const radioFormSchema = z.object({
  period: z.string().min(1, "Escolha o turno"),
  // enum, e não min(1): valor antigo não aparece marcado e iria no envio.
  order: z.object({
    plan: z.string().pipe(z.enum(PLAN_VALUES, "Escolha o plano")),
  }),
  note: z.string(),
});
