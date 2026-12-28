import type { QueryClient } from "@tanstack/react-query";

// ui-registry: session-expired v0.5.0
export interface IExpiredSession {
  // Caminho deste site, com busca e hash.
  returnTo: string | null;
}

export interface ISessionExpiredOptions {
  loginPath: string;
  // Função, porque o cliente pode nascer depois.
  getQueryClient: () => QueryClient;
  onExpire: (session: IExpiredSession) => void;
  // 401 de senha errada não é sessão expirada.
  isPublicRequest?: (url: string) => boolean;
}

export interface ISessionExpiredHandler {
  handleError: (error: unknown) => boolean;
  release: () => void;
}
