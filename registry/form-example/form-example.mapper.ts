import {
  formatCnpj,
  formatCpf,
  formatPhone,
  isValidCpf,
} from "@/lib/format-br";

import { CONTACT_CHANNEL_OPTIONS } from "./form-example.constant";
import type { Customer, ICustomerSummaryRow } from "./form-example.interface";

// ui-registry: form-example v0.5.0
export function toCustomerSummary(customer: Customer): ICustomerSummaryRow[] {
  const channel = CONTACT_CHANNEL_OPTIONS.find(
    (option) => option.value === customer.contactChannel,
  );
  let document = formatCnpj(customer.document);
  if (isValidCpf(customer.document)) document = formatCpf(customer.document);

  return [
    { label: "Nome", value: customer.name },
    { label: "CPF ou CNPJ", value: document },
    { label: "Telefone", value: formatPhone(customer.phone) },
    { label: "Canal de contato", value: channel?.label || "" },
  ];
}
