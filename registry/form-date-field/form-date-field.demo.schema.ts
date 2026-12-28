import { z } from "zod";

import {
  MAX_DAY,
  MIN_DAY,
  OLDEST_BIRTH_DAY,
} from "./form-date-field.demo.constant";

export const dateFormSchema = z.object({
  dueDay: z.iso
    .date("Informe uma data que existe")
    .refine((day) => day >= MIN_DAY, "Escolha a partir de 02/03/2026")
    .refine((day) => day <= MAX_DAY, "Escolha até 30/04/2026"),
  birthDay: z
    .literal("")
    .or(
      z.iso
        .date("Informe uma data que existe")
        .refine((day) => day >= OLDEST_BIRTH_DAY, "Confira o ano"),
    ),
});
