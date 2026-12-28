import type { z } from "zod";

import type { staySchema } from "./form-date-range-field.demo.schema";

export type StayValues = z.input<typeof staySchema>;
