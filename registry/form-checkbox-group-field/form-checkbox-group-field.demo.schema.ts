import { z } from "zod";

import { CHANNEL_VALUES } from "./form-checkbox-group-field.demo.constant";

export const checkboxGroupFormSchema = z.object({
  channels: z
    .array(z.string().pipe(z.enum(CHANNEL_VALUES, "Canal que não existe mais")))
    .min(1, "Escolha ao menos um canal"),
  note: z.string(),
});
