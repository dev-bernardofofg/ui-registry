import type { z } from "zod";

import type { customerFormSchema } from "./form-query-sync.demo.schema";

export type CustomerForm = z.infer<typeof customerFormSchema>;

export interface IAccountForm {
  name: string;
  phone: string;
}
