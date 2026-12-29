import type { QueryClient } from "@tanstack/react-query";

import type {
  ISessionExpiredHandler,
  ISessionExpiredOptions,
} from "./session-expired.interface";
import {
  isSamePath,
  isUnauthorized,
  readRequestUrl,
  toInternalPath,
} from "./session-expired.util";

// ui-registry: session-expired v0.6.0
function clearSessionData(client: QueryClient) {
  const cache = client.getQueryCache();
  for (const query of cache.getAll()) {
    // Com clear(), o componente montado continuaria preso à query antiga, com o dado da pessoa anterior.
    if (query.getObserversCount() > 0) query.reset();
    else cache.remove(query);
  }
  client.getMutationCache().clear();
}

export function createSessionExpiredHandler({
  loginPath,
  getQueryClient,
  onExpire,
  isPublicRequest = () => false,
}: ISessionExpiredOptions): ISessionExpiredHandler {
  let hasExpired = false;

  return {
    handleError: (error) => {
      if (!isUnauthorized(error)) return false;
      if (isPublicRequest(readRequestUrl(error))) return false;
      // No servidor, esta variável valeria para todas as pessoas.
      if (hasExpired || typeof window === "undefined") return true;

      const { pathname, search, hash } = window.location;
      // Voltar do login para o login não levaria a lugar nenhum.
      if (isSamePath(pathname, loginPath)) return true;

      hasExpired = true;
      clearSessionData(getQueryClient());
      onExpire({ returnTo: toInternalPath(`${pathname}${search}${hash}`) });
      return true;
    },
    release: () => {
      hasExpired = false;
      // Quem não desmontou no login ficou sem dado: busca o da pessoa que entrou.
      void getQueryClient().invalidateQueries();
    },
  };
}
