import { z } from "zod";

import { isValidDay } from "@/lib/date-br";

export const contactFormSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome"),
  email: z.email("E-mail inválido"),
  city: z.string().min(1, "Escolha a cidade"),
  startDay: z.string().refine(isValidDay, "Informe a data de início"),
});

export const nameFormSchema = contactFormSchema.pick({ name: true });

// O dialog que usa este schema só mostra o nome.
export const codeFormSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome"),
  code: z.string().min(1, "Falta o código do contato"),
});

export const orderFormSchema = z.object({
  title: z.string().trim().min(1, "Informe o título"),
});
