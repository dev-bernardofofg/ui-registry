import type { z } from "zod";

import type { dateFormSchema } from "./form-date-field.demo.schema";

export type DateFormValues = z.input<typeof dateFormSchema>;
