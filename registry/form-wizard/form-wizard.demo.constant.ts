import { ApiError } from "@/lib/api-client.error";

import type { BadgeForm, EventFormInput } from "./form-wizard.demo.interface";

export const EVENT_DEFAULTS: EventFormInput = {
  name: "",
  email: "",
  limit: null,
  guests: [],
  notes: "",
};

export const EMPTY_BADGE: BadgeForm = { name: "", role: "", code: "" };

export const DEFAULT_DELAY_MS = 600;
export const FAST_DELAY_MS = 30;
export const FAST_EMAIL = "rapido@example.com";

export const TAKEN_EMAIL = "usado@example.com";
export const TAKEN_EMAIL_ERROR = new ApiError({
  status: 422,
  message: "Confira os dados.",
  fieldErrors: { email: "E-mail já usado em outro evento" },
});

export const OFFLINE_EMAIL = "erro@example.com";
export const OFFLINE_ERROR = new ApiError({
  status: 503,
  message: "Serviço fora do ar. Tente de novo.",
});
