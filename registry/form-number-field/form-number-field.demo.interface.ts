import type { z } from "zod";

import type { numberFormSchema } from "./form-number-field.demo.schema";

export interface INumberFieldValues {
  empty: number | null;
  filled: number | null;
  weight: number | null;
  temperature: number | null;
  invalid: number | null;
  disabled: number | null;
}

export type NumberFormInput = z.input<typeof numberFormSchema>;
export type NumberFormOutput = z.output<typeof numberFormSchema>;
