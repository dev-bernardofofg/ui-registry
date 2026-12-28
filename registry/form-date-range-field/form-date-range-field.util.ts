import type { IRangeError } from "./form-date-range-field.interface";

// ui-registry: form-date-range-field v0.5.0
export function readRangeMessage(error: IRangeError | undefined) {
  if (!error) return undefined;
  return error.message || error.from?.message || error.to?.message;
}
