import { ApiError } from "@/lib/api-client.error";

import type {
  ContactField,
  ContactForm,
  IContact,
  NameField,
} from "./form-dialog.demo.interface";

export const SAVE_DELAY_MS = 600;
// Mais rápida que a animação de saída do dialog.
export const FAST_DELAY_MS = 30;
export const FAST_EMAIL = "rapido@example.com";

export const EMPTY_CONTACT: ContactForm = {
  name: "",
  email: "",
  city: "",
  startDay: "",
};

export const CONTACTS: IContact[] = [
  {
    id: "contact-1",
    name: "Ana Exemplo",
    email: "ana@example.com",
    city: "c-1",
    startDay: "2026-03-10",
  },
  {
    id: "contact-2",
    name: "Bruno Exemplo",
    email: "bruno@example.com",
    city: "c-2",
    startDay: "2026-04-02",
  },
];

// Está na lista, e a API não o tem mais.
export const GONE_CONTACT: IContact = {
  id: "contact-3",
  name: "Caio Exemplo",
  email: "caio@example.com",
  city: "c-3",
  startDay: "2026-05-04",
};
export const GONE_ERROR = new ApiError({
  status: 404,
  message: "O contato não existe mais.",
});
export const LOAD_DELAY_MS = 800;
export const LOADING_TITLE_ID = "form-dialog-contacts";

export const CITY_OPTIONS = [
  { label: "Recife", value: "c-1" },
  { label: "João Pessoa", value: "c-2" },
  { label: "Maceió", value: "c-3" },
];

// Na ordem da tela.
export const CONTACT_FIELDS: ContactField[] = [
  "name",
  "email",
  "city",
  "startDay",
];

export const NAME_FIELDS: NameField[] = ["name"];

export const TAKEN_EMAIL = "usado@example.com";
export const TAKEN_EMAIL_ERROR = new ApiError({
  status: 422,
  message: "Confira os dados.",
  fieldErrors: { email: "E-mail já cadastrado" },
});

export const OFFLINE_EMAIL = "erro@example.com";
export const OFFLINE_ERROR = new ApiError({
  status: 503,
  message: "Serviço fora do ar. Tente de novo.",
});
