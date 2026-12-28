import { fakeRequest } from "@/demos/demo-api.util";

import {
  FAST_DELAY_MS,
  FAST_EMAIL,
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
