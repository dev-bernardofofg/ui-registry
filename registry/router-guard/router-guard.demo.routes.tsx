import {
  createMemoryHistory,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  Outlet,
  useRouter,
  useRouterState,
} from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";
import { getReturnPath, requireAuth } from "@/lib/router-guard";
import { parseSearch } from "@/lib/url-state";

import {
  HOME_PATH,
  LOGIN_PATH,
  PRIVATE_HREF,
  UNSAFE_LINKS,
} from "./router-guard.demo.constant";
import type { IDemoContext } from "./router-guard.demo.interface";
import { createDemoSession } from "./router-guard.demo.session";
import { loginSearchSchema } from "./router-guard.demo.schema";

function RootLayout() {
  const router = useRouter();
  const { session } = rootRoute.useRouteContext();
  const url = useRouterState({ select: ({ location }) => location.href });

  const handleSignOut = async () => {
    session.setSignedIn(false);
    await router.invalidate();
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.navigate({ href: PRIVATE_HREF })}
        >
          Abrir pedidos
        </Button>
        <Button type="button" variant="outline" onClick={handleSignOut}>
          Sair
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.history.back()}
        >
          Voltar
        </Button>
        {UNSAFE_LINKS.map((address) => (
          <Button
            key={address}
            type="button"
            variant="outline"
            onClick={() =>
              router.history.push(
                `${LOGIN_PATH}?${new URLSearchParams({ returnTo: address })}`,
              )
            }
          >
            Login com {address}
          </Button>
        ))}
      </div>
      <Outlet />
      <DemoOutput label="URL" value={url} />
      <DemoOutput
        label="Buscas da rota fechada"
        value={session.getLoadCount()}
      />
    </div>
  );
}

function LoginPage() {
  const router = useRouter();
  const { session } = rootRoute.useRouteContext();
  const { returnTo } = loginRoute.useSearch();

  const handleSignIn = async () => {
    session.setSignedIn(true);
    await router.navigate({
      href: getReturnPath(returnTo, {
        loginPath: LOGIN_PATH,
        fallback: HOME_PATH,
      }),
      replace: true,
    });
  };

  return (
    <Button type="button" onClick={handleSignIn}>
      Entrar
    </Button>
  );
}

const rootRoute = createRootRouteWithContext<IDemoContext>()({
  component: RootLayout,
});

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: HOME_PATH,
  component: () => <p>Página inicial, aberta para todos.</p>,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: LOGIN_PATH,
  validateSearch: (search: Record<string, unknown>) =>
    parseSearch(loginSearchSchema, search),
  component: LoginPage,
});

const privateRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "private",
  beforeLoad: ({ context, location }) =>
    requireAuth({
      isAuthenticated: context.session.isSignedIn(),
      location,
      loginPath: LOGIN_PATH,
    }),
});

const ordersRoute = createRoute({
  getParentRoute: () => privateRoute,
  path: "/pedidos",
  loader: ({ context }) => {
    context.session.countLoad();
  },
  component: () => <p>Pedidos, só com sessão.</p>,
});

export const createDemoRouter = () =>
  createRouter({
    routeTree: rootRoute.addChildren([
      homeRoute,
      loginRoute,
      privateRoute.addChildren([ordersRoute]),
    ]),
    history: createMemoryHistory({ initialEntries: [HOME_PATH] }),
    context: { session: createDemoSession() },
  });
