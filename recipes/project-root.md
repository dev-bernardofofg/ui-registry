# Raiz do projeto

O que toda receita de tela supõe pronto. Faça uma vez por projeto. **Arquivo que já existe fica: some só o que falta nele.** Projeto com `QueryClient`, cliente de API ou aviso de mutation próprio usa o dele, sem criar o segundo.

## Instalar

```bash
yes n | npx shadcn@4.24.1 add dev-bernardofofg/ui-registry/query-provider#v0.4.0 dev-bernardofofg/ui-registry/api-client#v0.4.0 dev-bernardofofg/ui-registry/mutation-toast#v0.4.0 dev-bernardofofg/ui-registry/confirm-dialog#v0.4.0 --yes
```

## Código

```ts
// src/lib/api.ts
import { createApiClient } from "@/lib/api-client";

export const api = createApiClient({ baseUrl: "/api" });
```

Sem `<ConfirmDialog />`, excluir e a pergunta de alterações não salvas falham. Sem `<Toaster />`, nenhum aviso aparece.

```tsx
// src/components/app-providers.tsx
"use client";

import type { PropsWithChildren } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog/confirm-dialog";
import { QueryProvider } from "@/components/query/query-provider";
import { Toaster } from "@/components/ui/sonner";
import { toApiError } from "@/lib/api-client.error";
import { createMutationToast } from "@/lib/mutation-toast";

const mutationToast = createMutationToast({
  getErrorMessage: (error) => toApiError(error).message,
});

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <QueryProvider mutationCallbacks={mutationToast}>
      {children}
      <ConfirmDialog />
      <Toaster />
    </QueryProvider>
  );
}
```

## TanStack Router

```bash
yes n | npx shadcn@4.24.1 add dev-bernardofofg/ui-registry/router-search#v0.4.0 dev-bernardofofg/ui-registry/error-boundary#v0.4.0 --yes
```

As receitas usam rotas em arquivo. O projeto precisa de `@tanstack/react-router` e, em desenvolvimento, de `@tanstack/router-plugin`. No `vite.config.ts`, `tanstackRouter({ target: "react", autoCodeSplitting: true })` vem antes de `react()`. O `src/routeTree.gen.ts` sai no primeiro `vite dev` ou `vite build`: antes disso, o `tsc` acusa a falta dele.

```tsx
// src/routes/__root.tsx
import { createRootRoute, Outlet } from "@tanstack/react-router";

import { AppProviders } from "@/components/app-providers";

export const Route = createRootRoute({ component: RootLayout });

function RootLayout() {
  return (
    <AppProviders>
      <Outlet />
    </AppProviders>
  );
}
```

```tsx
// src/components/route-error.tsx
import { type ErrorComponentProps, useRouter } from "@tanstack/react-router";

import { ErrorFallback } from "@/components/error-boundary/error-fallback";

// Sem ela, a falha de uma guarda ou de uma tela mostra o aviso do roteador, em inglês.
export function RouteError({ error }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <ErrorFallback
      error={error}
      resetErrorBoundary={() => void router.invalidate()}
    />
  );
}
```

```ts
// src/router.ts
import { createRouter } from "@tanstack/react-router";

import { RouteError } from "@/components/route-error";
import { parseExactSearch } from "@/lib/router-search";

import { routeTree } from "./routeTree.gen";

export const router = createRouter({
  routeTree,
  parseSearch: parseExactSearch,
  defaultErrorComponent: RouteError,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
```

```tsx
// src/main.tsx
import { RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./index.css";
import { router } from "./router";

const root = document.getElementById("root");
if (!root) throw new Error("Falta o #root.");
createRoot(root).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
```

- **A rota `/` precisa existir:** sem ela, abrir o site ou entrar pelo login mostra "Not Found". Sem tela inicial, crie `src/routes/index.tsx` com `beforeLoad: () => { throw redirect({ to: "/clients", replace: true }); }`.
- **Com a receita de login no projeto,** toda página fechada fica em `src/routes/_app/`, inclusive a `/`, em `_app/index.tsx`. Mova o arquivo da rota e ponha `/_app` no texto: `createFileRoute("/clients")` vira `createFileRoute("/_app/clients")`. O endereço no navegador não muda, e os links continuam `to="/clients"`.

## Next.js

```bash
yes n | npx shadcn@4.24.1 add dev-bernardofofg/ui-registry/url-state#v0.4.0 --yes
```

```tsx
// src/app/layout.tsx
import type { PropsWithChildren } from "react";

import { AppProviders } from "@/components/app-providers";

import "../index.css";

export default function RootLayout({ children }: PropsWithChildren) {
  return (
    <html lang="pt-BR">
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
```
