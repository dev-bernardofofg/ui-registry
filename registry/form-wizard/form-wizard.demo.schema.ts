import { z } from "zod";

import { checkName } from "./form-wizard.demo.check";

const BIG_EVENT = 100;

export const eventFormSchema = z
  .object({
    name: z.string().trim().min(1, "Informe o nome do evento"),
    email: z.email("E-mail inválido"),
    limit: z
      .number()
      .nullable()
      .pipe(z.number("Informe o limite").min(1, "O limite começa em 1")),
    guests: z
      .array(
        z.object({ name: z.string().trim().min(1, "Informe o convidado") }),
      )
      .min(1, "Adicione ao menos um convidado"),
    notes: z.string().trim().min(1, "Escreva a observação"),
  })
  // Regra entre a etapa 1 e a 2. Aponta para a 1 porque passa com a lista ainda vazia.
  .refine(({ limit, guests }) => guests.length <= limit, {
    path: ["limit"],
    message: "Há mais convidados do que o limite",
  })
  // Regra entre a etapa 1 e a 3. Falha com a 3 vazia: aponta para a 3, senão prenderia na 1.
  .refine(
    ({ limit, notes }) => limit < BIG_EVENT || notes.includes("segurança"),
    { path: ["notes"], message: "Evento grande: descreva a segurança" },
  );

export const badgeFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Informe o nome")
    .refine(checkName, "Este nome já tem crachá"),
  role: z.string().trim().min(1, "Informe a função"),
  code: z.string().trim().min(1, "Informe o código"),
});
