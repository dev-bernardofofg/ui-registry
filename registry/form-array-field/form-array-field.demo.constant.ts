import type {
  KitForm,
  OrderFormInput,
} from "./form-array-field.demo.interface";

export const MAX_ITEMS = 3;
export const PART_COUNT = 20;

export const ORDER_DEFAULTS: OrderFormInput = {
  customer: "Ana Exemplo",
  // O id do dado precisa chegar igual ao envio.
  items: [{ id: "item-7", product: "Caderno", quantity: 2 }],
  notes: "",
};
export const EMPTY_ORDER_ITEM = { id: "", product: "", quantity: null };

export const KIT_DEFAULTS: KitForm = {
  kits: [
    {
      name: "Kit escolar",
      parts: Array.from({ length: PART_COUNT }, (_, index) => ({
        code: `P${index + 1}`,
      })),
    },
    { name: "Kit viagem", parts: [{ code: "V1" }] },
  ],
};
export const EMPTY_KIT = { name: "", parts: [{ code: "" }] };

export const STATIC_DEFAULTS = {
  phones: [{ number: "" }],
  emails: [{ address: "ana@example.com" }],
};
