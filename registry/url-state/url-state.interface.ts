import type { z } from "zod";

// ui-registry: url-state v0.3.0
export type SearchSchema = z.ZodObject;

// O objeto é o searchParams do Next.js ou o search já lido pelo TanStack Router.
export type SearchSource = URLSearchParams | Record<string, unknown>;
