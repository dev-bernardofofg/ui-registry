import type { z } from "zod";

import type { eventFormSchema } from "./form-error-summary.demo.schema";

export type EventFormInput = z.input<typeof eventFormSchema>;
