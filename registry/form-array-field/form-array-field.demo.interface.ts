import type { z } from "zod";

import type {
  kitFormSchema,
  orderFormSchema,
} from "./form-array-field.demo.schema";

export type OrderFormInput = z.input<typeof orderFormSchema>;
export type OrderFormOutput = z.output<typeof orderFormSchema>;
export type KitForm = z.infer<typeof kitFormSchema>;
