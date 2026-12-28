import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  useRouter,
  useRouterState,
} from "@tanstack/react-router";

import { SearchInput } from "@/components/search-input/search-input";
import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";
import { useSearchState } from "@/hooks/use-search-state";
import { createRouteSearch, parseExactSearch } from "@/lib/router-search";

import { INITIAL_ENTRY, STATUS_OPTIONS } from "./router-search.demo.constant";
import { ordersSearchSchema } from "./router-search.demo.schema";

function RootLayout() {
  const router = useRouter();
  const url = useRouterState({ select: ({ location }) => location.href });

  return (
    <>
      <Outlet />
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.history.back()}
        >
          Voltar
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.history.forward()}
        >
          Avançar
        </Button>
      </div>
      <DemoOutput label="URL" value={url} />
      <DemoOutput
        label="Registros no histórico"
        value={router.history.length}
      />
    </>
  );
}

function OrdersPage() {
  const [search, setSearch] = useSearchState(ordersRoute);

  return (
    <div className="flex flex-col gap-4">
      <SearchInput
        label="Buscar pedidos"
        value={search.q}
        onChange={(q) => setSearch({ q }, { replace: true })}
      />
      <div role="group" aria-label="Situação" className="flex flex-wrap gap-2">
        {STATUS_OPTIONS.map(({ value, label }) => (
          <Button
            key={value}
            type="button"
            size="sm"
            variant={search.status === value ? "default" : "outline"}
            aria-pressed={search.status === value}
            onClick={() => setSearch({ status: value })}
          >
            {label}
          </Button>
        ))}
      </div>
      <Button
        type="button"
        variant="outline"
        onClick={() => setSearch({ page: search.page + 1 })}
      >
        Próxima página
      </Button>
      <DemoOutput label="Search lido" value={search} />
      <Outlet />
    </div>
  );
}

function OrderDetail() {
  const { orderId } = orderRoute.useParams();
  return <p className="text-sm">Pedido {orderId} aberto ao lado da lista.</p>;
}

const rootRoute = createRootRoute({ component: RootLayout });

const ordersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/pedidos",
  ...createRouteSearch(ordersSearchSchema),
  component: OrdersPage,
});

const orderRoute = createRoute({
  getParentRoute: () => ordersRoute,
  path: "/$orderId",
  component: OrderDetail,
});

export const createDemoRouter = () =>
  createRouter({
    routeTree: rootRoute.addChildren([ordersRoute.addChildren([orderRoute])]),
    parseSearch: parseExactSearch,
    history: createMemoryHistory({ initialEntries: [INITIAL_ENTRY] }),
  });
