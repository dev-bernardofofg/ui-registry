import { redirect } from "@tanstack/react-router";

import { isSamePath, toInternalPath } from "@/lib/session-expired.util";

import { DEFAULT_RETURN_PATH, RETURN_TO_KEY } from "./router-guard.constant";
import type {
  IRequireAuthInput,
  IReturnPathOptions,
} from "./router-guard.interface";

// ui-registry: router-guard v0.5.0
export function requireAuth({
  isAuthenticated,
  location,
  loginPath,
}: IRequireAuthInput) {
  // Guarda na rota raiz também roda no login: sem isto, o redirecionamento não acabaria.
  if (isAuthenticated || isSamePath(location.pathname, loginPath)) return;
  const params = new URLSearchParams({ [RETURN_TO_KEY]: location.href });
  // replace: o Voltar no login não pode cair de novo na página fechada.
  throw redirect({ href: `${loginPath}?${params}`, replace: true });
}

// O valor vem da URL, e qualquer pessoa pode montar um link com ele.
export function getReturnPath(
  value: unknown,
  { loginPath, fallback = DEFAULT_RETURN_PATH }: IReturnPathOptions,
) {
  const path = toInternalPath(value);
  if (!path) return fallback;
  const [pathname = ""] = path.split(/[?#]/);
  if (isSamePath(pathname, loginPath)) return fallback;
  return path;
}
