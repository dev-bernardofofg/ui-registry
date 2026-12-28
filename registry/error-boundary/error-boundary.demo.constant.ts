import { QueryClient } from "@tanstack/react-query";

export const INTERNAL_MESSAGE = "connect ECONNREFUSED 10.0.0.12:5432";
export const REPORT_KEY = ["error-boundary-demo", "report"];
export const REQUEST_DELAY_MS = 200;

export const demoQueryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});
export const NEXT_NOT_FOUND_DIGEST = "NEXT_HTTP_ERROR_FALLBACK;404";
