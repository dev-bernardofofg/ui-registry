import { fakeRequest } from "@/demos/demo-api.util";

import {
  DEFAULT_DELAY_MS,
  FAST_DELAY_MS,
  FAST_EMAIL,
  OFFLINE_EMAIL,
  OFFLINE_ERROR,
  TAKEN_EMAIL,
  TAKEN_EMAIL_ERROR,
} from "./form-wizard.demo.constant";
import type { EventForm } from "./form-wizard.demo.interface";

export function saveEvent(values: EventForm) {
  let error: Error | undefined;
  if (values.email === TAKEN_EMAIL) error = TAKEN_EMAIL_ERROR;
  if (values.email === OFFLINE_EMAIL) error = OFFLINE_ERROR;
  let delayMs = DEFAULT_DELAY_MS;
  if (values.email === FAST_EMAIL) delayMs = FAST_DELAY_MS;
  return fakeRequest({ data: values, delayMs, error });
}
