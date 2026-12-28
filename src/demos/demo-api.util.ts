import {
  DEFAULT_DELAY_MS,
  DEFAULT_STATUS,
  EMPTY_BODY_STATUSES,
} from "./demo.constant";
import type { FakeHandler, IFakeRequestInput } from "./types/demo.interface";

function wait(delayMs: number, signal?: AbortSignal | null) {
  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }
    const timer = setTimeout(resolve, delayMs);
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(signal.reason);
      },
      { once: true },
    );
  });
}

// API lenta, com erro ou fora de ordem (dê espera maior à primeira chamada), sem rede.
export async function fakeRequest<TData>({
  data,
  delayMs = DEFAULT_DELAY_MS,
  error,
  signal,
}: IFakeRequestInput<TData>) {
  await wait(delayMs, signal);
  if (error) throw error;
  return data;
}

// Para item que fala com fetch: o handler recebe o Request e diz status, corpo e espera.
export function createFakeFetch(handler: FakeHandler): typeof fetch {
  return async (input, init) => {
    // Endereço relativo só vale com a página como base.
    let address: RequestInfo | URL = input;
    if (typeof input === "string") {
      address = new URL(input, window.location.href);
    }
    const request = new Request(address, init);
    const {
      status = DEFAULT_STATUS,
      // Erro sem corpo: undefined não vira JSON.
      body = null,
      delayMs = DEFAULT_DELAY_MS,
    } = await handler(request);
    await wait(delayMs, request.signal);

    if (EMPTY_BODY_STATUSES.includes(status)) {
      return new Response(null, { status });
    }
    return Response.json(body, { status });
  };
}
