import { z } from "zod";

import { PASSWORD_RULES } from "./form-password-field.demo.constant";

export const passwordFormSchema = z.object({
  account: z.object({
    current: z.string().min(1, "Informe a senha atual"),
    next: z
      .string()
      .refine(
        (password) => PASSWORD_RULES.every(({ test }) => test(password)),
        "A senha não atende às regras",
      ),
  }),
});
