import { z } from "zod";

import { addDays, isValidDay } from "@/lib/date-br";

import { MAX_STAY_DAYS } from "./form-date-range-field.demo.constant";

export const staySchema = z.object({
  stay: z
    // Só texto aqui: erro que nasce em from ou to, o React Hook Form esconde fora do envio.
    .object({ from: z.string(), to: z.string() })
    .refine(
      ({ from, to }) => isValidDay(from) && isValidDay(to) && from <= to,
      // Sem abort, a regra de baixo rodaria com o período vazio, e addDays("") lança erro.
      { error: "Escolha o período", abort: true },
    )
    .refine(({ from, to }) => to < addDays(from, MAX_STAY_DAYS), {
      error: `Escolha até ${MAX_STAY_DAYS} dias`,
    }),
});
