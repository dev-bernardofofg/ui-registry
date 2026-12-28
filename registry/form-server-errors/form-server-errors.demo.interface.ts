import type { z } from "zod";

import type { FieldPattern } from "@/lib/field-pattern.interface";

import type { orderFormSchema } from "./form-server-errors.demo.schema";

export type OrderForm = z.infer<typeof orderFormSchema>;
export type OrderField = FieldPattern<OrderForm>;

export interface IErrorCase {
  label: string;
  error: Error;
}
