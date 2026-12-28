import type { ErrorLabels } from "@/components/form/form-error-summary.interface";

import type { EventFormInput } from "./form-error-summary.demo.interface";

export const EVENT_FORM_DEFAULTS: EventFormInput = {
  title: "",
  email: "",
  category: "",
  startsAt: "2027-03-10",
  endsAt: "2027-03-01",
  guests: [{ name: "Ana Exemplo" }, { name: "" }],
  acceptsTerms: false,
};

export const EVENT_LABELS: ErrorLabels<EventFormInput> = {
  title: "Título",
  email: "E-mail",
  category: "Categoria",
  startsAt: "Início",
  endsAt: "Fim",
  "guests.*.name": (guest) => `Nome do convidado ${guest}`,
  acceptsTerms: "Termos",
};

export const CATEGORY_OPTIONS = [
  { label: "Palestra", value: "talk" },
  { label: "Oficina", value: "workshop" },
];

export const SERVER_ERROR_TEXT = "O servidor recusou o evento. Tente de novo.";
