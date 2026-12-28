import { NEXT_DIGEST_PREFIX } from "./error-boundary.constant";

// ui-registry: error-boundary v0.4.0
// notFound() e redirect() do Next.js lançam um erro que o próprio Next pega mais acima.
export const isNextControlError = (error: unknown) =>
  typeof error === "object" &&
  error !== null &&
  "digest" in error &&
  typeof error.digest === "string" &&
  error.digest.startsWith(NEXT_DIGEST_PREFIX);
