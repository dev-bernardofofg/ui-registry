import { createFakeFetch } from "@/demos/demo-api.util";
import { toApiError } from "@/lib/api-client.error";
import { isAbortError } from "@/lib/api-client.util";

import { FAKE_REPLIES } from "./api-client.demo.constant";
import type { ICallOutcome } from "./api-client.demo.interface";

export async function sendFakeRequest(
  input: RequestInfo | URL,
  init?: RequestInit,
) {
  if (String(input).endsWith("/html")) {
    return new Response("<html><h1>502 Bad Gateway</h1></html>", {
      status: 502,
      headers: { "Content-Type": "text/html" },
    });
  }
  const send = createFakeFetch(({ method, url }) => {
    const { pathname } = new URL(url);
    return FAKE_REPLIES[`${method} ${pathname}`] || { status: 404, body: null };
  });
  return send(input, init);
}

export function toOutcome(error: unknown): ICallOutcome {
  if (isAbortError(error)) return { result: "cancelada" };
  const { name, status, message, fieldErrors } = toApiError(error);
  return { result: "erro", name, status, message, fieldErrors };
}
