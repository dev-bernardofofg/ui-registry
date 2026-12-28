import type { QueryKey } from "@tanstack/react-query";

// ui-registry: mutation-toast v0.4.0
export interface IMutationToastMeta {
  successMessage?: string;
  // false: a tela mostra o erro de outro jeito.
  errorMessage?: string | false;
  invalidates?: readonly QueryKey[];
}

// O TanStack Query ignora, sem avisar, um interface registrado direto: falta nele a assinatura de índice.
export type MutationToastMeta = Pick<
  IMutationToastMeta,
  keyof IMutationToastMeta
>;

export interface IMutationToastOptions {
  // null: não avisa.
  getErrorMessage?: (error: unknown) => string | null;
}

declare module "@tanstack/react-query" {
  interface Register {
    mutationMeta: MutationToastMeta;
  }
}
