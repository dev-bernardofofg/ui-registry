import { ApiError } from "@/lib/api-client.error";

import type {
  IErrorCase,
  OrderField,
  OrderForm,
} from "./form-server-errors.demo.interface";

export const ORDER_DEFAULTS: OrderForm = {
  customer: "Ana Exemplo",
  email: "ana@example.com",
  items: [{ product: "Caderno" }, { product: "Caneta" }],
};
// Na ordem da tela.
export const ORDER_FIELDS: OrderField[] = [
  "customer",
  "email",
  "items.*.product",
];

export const FALLBACK_TEXT = "Não foi possível salvar o pedido.";

export const ERROR_CASES: IErrorCase[] = [
  {
    label: "Salvar com erro nos campos",
    error: new ApiError({
      status: 422,
      message: "Confira os dados.",
      // Fora da ordem da tela.
      fieldErrors: {
        "items[1].product": "Produto fora de linha",
        email: "E-mail já cadastrado",
      },
    }),
  },
  {
    label: "Salvar com campo que a tela não tem",
    error: new ApiError({
      status: 422,
      message: "Confira os dados",
      fieldErrors: {
        "address.zip": "CEP fora da área de entrega",
        "items.0.product": "Produto fora de linha",
      },
    }),
  },
  {
    label: "Salvar com erro no código",
    error: new TypeError("Cannot read properties of undefined"),
  },
];
