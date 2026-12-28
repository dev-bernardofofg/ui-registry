import { z } from "zod";

import { MAX_TOPICS } from "./form-multi-select-field.demo.constant";

export const multiSelectFormSchema = z.object({
  topics: z
    .array(z.string())
    .min(1, "Escolha ao menos um assunto")
    .max(MAX_TOPICS, `Escolha até ${MAX_TOPICS}`),
});
