import { QueryCache, QueryClient } from "@tanstack/react-query";

import { createFakeFetch } from "@/demos/demo-api.util";
import { createSessionExpiredHandler } from "@/lib/session-expired";
import type { IExpiredSession } from "@/lib/session-expired.interface";

const LOGIN_URL = "/api/auth/login";
const ACCOUNT_URL = "/api/me";
// Cada resposta chega em um momento: os 401 não vêm no mesmo instante.
const DELAYS_MS: Record<string, number> = {
  "/api/me": 40,
  "/api/orders": 80,
  "/api/profile": 160,
  "/api/balance": 240,
};

export function createDemoSession(
  onExpire: (session: IExpiredSession, cachedQueries: number) => void,
) {
  let isSignedIn = true;
  let person = "Ana";
  const send = createFakeFetch(({ url }) => {
    const { pathname } = new URL(url);
    if (pathname === LOGIN_URL) {
      return { status: 401, body: null, delayMs: 80 };
    }
    const delayMs = DELAYS_MS[pathname];
    if (!isSignedIn) return { status: 401, body: null, delayMs };
    if (pathname === ACCOUNT_URL) return { body: person, delayMs };
    return { body: "carregado", delayMs };
  });

  // Como o interceptor do axios: todo 401 passa pelo handler, inclusive de chamada fora do Query.
  const request = async (path: string) => {
    const reply = await send(path);
    const body: string = await reply.json();
    if (reply.ok) return body;
    const { status } = reply;
    const error = Object.assign(new Error(`Falhou com ${status}`), {
      status,
      url: path,
      isSessionExpired: false,
    });
    error.isSessionExpired = session.handleError(error);
    throw error;
  };

  const client = new QueryClient({
    queryCache: new QueryCache({
      onError: (error) => session.handleError(error),
    }),
    defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
  });
  const session = createSessionExpiredHandler({
    loginPath: "/login",
    getQueryClient: () => client,
    isPublicRequest: (url) => url === LOGIN_URL,
    onExpire: (expired) =>
      onExpire(
        expired,
        client.getQueriesData({
          predicate: ({ state }) => state.data !== undefined,
        }).length,
      ),
  });

  return {
    client,
    request,
    loadAccount: () => request(ACCOUNT_URL),
    expire: () => {
      isSignedIn = false;
    },
    tryWrongPassword: () =>
      request(LOGIN_URL).then(
        () => false,
        (error) => error.isSessionExpired === true,
      ),
    signIn: () => {
      isSignedIn = true;
      person = "Bia";
      session.release();
    },
  };
}
