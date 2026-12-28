import { fakeRequest } from "@/demos/demo-api.util";

import {
  CONTACTS,
  FAST_DELAY_MS,
  FAST_EMAIL,
  GONE_CONTACT,
  GONE_ERROR,
  LOAD_DELAY_MS,
  OFFLINE_EMAIL,
  OFFLINE_ERROR,
  SAVE_DELAY_MS,
  TAKEN_EMAIL,
  TAKEN_EMAIL_ERROR,
} from "./form-dialog.demo.constant";
import type { ContactForm } from "./form-dialog.demo.interface";

export function saveContact(values: ContactForm) {
  let error: Error | undefined;
  if (values.email === TAKEN_EMAIL) error = TAKEN_EMAIL_ERROR;
  if (values.email === OFFLINE_EMAIL) error = OFFLINE_ERROR;
  let delayMs = SAVE_DELAY_MS;
  if (values.email === FAST_EMAIL) delayMs = FAST_DELAY_MS;
  return fakeRequest({ data: values, delayMs, error });
}

export function loadContact(id: string) {
  const contact = CONTACTS.find((entry) => entry.id === id);
  let error: Error | undefined;
  if (!contact) error = GONE_ERROR;
  return fakeRequest({
    data: contact || GONE_CONTACT,
    delayMs: LOAD_DELAY_MS,
    error,
  });
}
