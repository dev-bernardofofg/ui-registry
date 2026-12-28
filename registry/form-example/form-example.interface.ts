import type { z } from "zod";

import type { customerSchema } from "./form-example.schema";

// ui-registry: form-example v0.5.0
export type CustomerFormInput = z.input<typeof customerSchema>;
export type Customer = z.output<typeof customerSchema>;

export interface IFormExampleProps {
  // Deve rejeitar quando o envio falha: é assim que o formulário mostra o erro e mantém os dados.
  onSubmit: (customer: Customer) => Promise<void>;
}

export interface ICustomerSummaryRow {
  label: string;
  value: string;
}
