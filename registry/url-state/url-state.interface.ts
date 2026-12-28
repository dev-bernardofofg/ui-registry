import type { z } from "zod";

// ui-registry: url-state v0.4.0
export type SearchSchema = z.ZodObject;

// O objeto é o searchParams do Next.js ou o search já lido pelo TanStack Router.
export type SearchSource = URLSearchParams | Record<string, unknown>;

// O useSearchParams() do Next.js serve aqui.
export type ReadableSearchParams = Pick<URLSearchParams, "toString">;

export interface ISetSearchOptions {
  // true troca o registro atual do histórico, e false cria outro. Padrão: só patch com page cria.
  replace?: boolean;
}

export type SetSearch<TSearch> = (
  patch: Partial<TSearch>,
  options?: ISetSearchOptions,
) => Promise<void>;
