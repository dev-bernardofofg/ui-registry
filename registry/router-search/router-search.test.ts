import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import { z } from "zod";

import { createRouteSearch, parseExactSearch } from "@/lib/router-search";
import { mergeSearch } from "@/lib/router-search.util";

const schema = z.object({
  q: z.string().default(""),
  page: z.number().int().min(1).default(1),
  status: z.array(z.enum(["paid", "late"])).default([]),
  late: z.boolean().optional(),
});

function createTestRouter(entry: string) {
  const rootRoute = createRootRoute();
  const ordersRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/pedidos",
    ...createRouteSearch(schema),
  });
  return createRouter({
    routeTree: rootRoute.addChildren([ordersRoute]),
    history: createMemoryHistory({ initialEntries: [entry] }),
    parseSearch: parseExactSearch,
  });
}

function readMatch(entry: string) {
  const router = createTestRouter(entry);
  const [, match] = router.matchRoutes(router.latestLocation);
  return match;
}

describe("createRouteSearch", () => {
  it("lê a URL do Router, com padrão por campo", () => {
    expect(readMatch("/pedidos?q=123&page=3&late=false")?.search).toEqual({
      q: "123",
      page: 3,
      status: [],
      late: false,
    });
  });

  it("parâmetro inválido não derruba a rota nem os outros filtros", () => {
    const match = readMatch(
      "/pedidos?page=abc&status=paid&status=x&late=talvez&q=ana",
    );
    expect(match?.searchError).toBeUndefined();
    expect(match?.search).toEqual({
      q: "ana",
      page: 1,
      status: ["paid"],
      late: undefined,
    });
  });

  it("schema com transform vira erro da rota, e não um valor que muda a cada clique", () => {
    const rootRoute = createRootRoute();
    const doubled = createRoute({
      getParentRoute: () => rootRoute,
      path: "/pedidos",
      ...createRouteSearch(
        z.object({
          size: z
            .number()
            .transform((size) => size * 2)
            .default(1),
        }),
      ),
    });
    const router = createRouter({
      routeTree: rootRoute.addChildren([doubled]),
      history: createMemoryHistory({ initialEntries: ["/pedidos?size=4"] }),
    });
    const [, match] = router.matchRoutes(router.latestLocation);
    expect(String(match?.searchError)).toContain('O campo "size"');
  });

  it("o padrão sai do link, e o que o schema não conhece fica", () => {
    const router = createTestRouter("/pedidos?page=4&utm_source=email");
    const { href } = router.buildLocation({
      to: "/pedidos",
      search: (current: Record<string, unknown>) => ({
        ...current,
        page: 1,
        q: "",
        status: [],
      }),
    });
    expect(href).toBe("/pedidos?utm_source=email");
  });
});

describe("parseExactSearch", () => {
  const LONG_KEY = "35200114200166000187550010000000071000000079";

  it.each([LONG_KEY, "12345678901234567", "1.50", "1e5", "-0", "007", "ana"])(
    "%s em link de fora chega igual ao texto",
    (text) => {
      const search = readMatch(`/pedidos?q=${text}`)?.search;
      expect(search).toMatchObject({ q: text });
    },
  );

  it("número com zero no fim ainda vale em campo de número", () => {
    expect(readMatch("/pedidos?page=3.0")?.search).toMatchObject({ page: 3 });
  });

  it("o link que o próprio Router monta volta igual", () => {
    const router = createTestRouter("/pedidos");
    for (const q of [LONG_KEY, "123", "true", "1.50", '"', "{}"]) {
      const { href } = router.buildLocation({ to: "/pedidos", search: { q } });
      expect(readMatch(href)?.search).toMatchObject({ q });
    }
  });
});

describe("mergeSearch", () => {
  const current = { q: "ana", page: 9, utm: "a" };

  it("filtro novo volta à página 1", () => {
    expect(mergeSearch(current, { q: "bia" })).toEqual({ q: "bia", utm: "a" });
    expect(mergeSearch(current, { pageSize: 50 })).toEqual({
      q: "ana",
      utm: "a",
      pageSize: 50,
    });
  });

  it("trocar a página mantém os filtros", () => {
    expect(mergeSearch(current, { page: 2 })).toEqual({ ...current, page: 2 });
  });
});
