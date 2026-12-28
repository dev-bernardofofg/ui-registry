import { z } from "zod";

import { cep, cpfOrCnpj, currency, optionalPhone } from "@/lib/zod-br";

export const customerSchema = z.object({
  document: cpfOrCnpj(),
  phone: optionalPhone(),
  cep: cep(),
  limit: currency({ message: "Informe o limite de crédito" }),
});
