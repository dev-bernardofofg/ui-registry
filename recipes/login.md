# Login

**Usar quando:** entrar com e-mail e senha, fechar rotas e voltar à página pedida depois de entrar.

**Pare antes de instalar se** o projeto usa zod 3 (avise, sem atualizar) ou já tem peça própria que atende: use a dele, conforme a regra 1 do [README](https://raw.githubusercontent.com/dev-bernardofofg/ui-registry/v0.6.1/README.md), e aproveite daqui só a ligação.

**Antes de tudo,** deixe pronta a [raiz do projeto](https://raw.githubusercontent.com/dev-bernardofofg/ui-registry/v0.6.1/recipes/project-root.md): consulta, API, avisos e roteador. É a mesma para todas as telas.

## Instalar

```bash
yes n | npx shadcn@4.24.1 add dev-bernardofofg/ui-registry/form-text-field#v0.6.1 dev-bernardofofg/ui-registry/form-password-field#v0.6.1 dev-bernardofofg/ui-registry/form-submit-button#v0.6.1 dev-bernardofofg/ui-registry/form-server-errors#v0.6.1 dev-bernardofofg/ui-registry/session-expired#v0.6.1 --yes
npm install zod@^4 @hookform/resolvers
```

## Código

Troque o `app-providers.tsx` da raiz por este, que trata o 401 de uma tela aberta. Se o seu já mudou, como com o `theme` do `<Toaster />`, some só `onError` e `getErrorMessage`.

```tsx
// src/components/app-providers.tsx
"use client";

import type { PropsWithChildren } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog/confirm-dialog";
import { QueryProvider } from "@/components/query/query-provider";
import { Toaster } from "@/components/ui/sonner";
import { toApiError } from "@/lib/api-client.error";
import { createMutationToast } from "@/lib/mutation-toast";
import { session } from "@/lib/session";

const mutationToast = createMutationToast({
  // Sem toast na sessão que caiu: a tela de login já avisa.
  getErrorMessage: (error) => {
    if (session.handleError(error)) return null;
    return toApiError(error).message;
  },
});

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <QueryProvider
      mutationCallbacks={mutationToast}
      onError={(error) => session.handleError(error)}
    >
      {children}
      <ConfirmDialog />
      <Toaster />
    </QueryProvider>
  );
}
```

```ts
// src/features/login/login.constant.ts
export const LOGIN_PATH = "/login";
export const LOGIN_API_PATH = "/auth/login";
export const UNAUTHORIZED_STATUS = 401;
export const WRONG_PASSWORD_MESSAGE = "E-mail ou senha incorretos.";
export const LOGIN_DEFAULTS = { email: "", password: "" };
export const ME_STALE_TIME_MS = 60_000;
```

```ts
// src/features/login/login.schema.ts
import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("E-mail inválido"),
  // Sem regra de tamanho: ela barraria senha antiga.
  password: z.string().min(1, "Informe a senha"),
});

export const loginSearchSchema = z.object({
  returnTo: z.string().optional(),
  expired: z.boolean().default(false),
});

export const meSchema = z.object({ name: z.string() });
```

```ts
// src/features/login/login.interface.ts
import type { z } from "zod";

import type { loginSchema } from "./login.schema";

export type LoginForm = z.output<typeof loginSchema>;

export interface ILoginPageProps {
  // A sessão caiu com a tela aberta. Quem nunca entrou não vê o aviso.
  isSessionExpired: boolean;
  onSuccess: () => unknown;
}
```

```tsx
// src/features/login/login-page.tsx
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";

import { FormPasswordField } from "@/components/form/form-password-field";
import { FormSubmitButton } from "@/components/form/form-submit-button";
import { FormTextField } from "@/components/form/form-text-field";
import { FieldError } from "@/components/ui/field";
import { api } from "@/lib/api";
import { toApiError } from "@/lib/api-client.error";
import { applyServerErrors } from "@/lib/form-server-errors";
import { session } from "@/lib/session";

import {
  LOGIN_API_PATH,
  LOGIN_DEFAULTS,
  UNAUTHORIZED_STATUS,
  WRONG_PASSWORD_MESSAGE,
} from "./login.constant";
import type { ILoginPageProps, LoginForm } from "./login.interface";
import { loginSchema } from "./login.schema";

export function LoginPage({ isSessionExpired, onSuccess }: ILoginPageProps) {
  const {
    control,
    handleSubmit,
    setError,
    getValues,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: LOGIN_DEFAULTS,
  });
  const signIn = useMutation({
    mutationFn: (values: LoginForm) =>
      api.post(LOGIN_API_PATH, { body: values }),
    // A falha já aparece no formulário.
    meta: { errorMessage: false },
  });

  const submit = async (values: LoginForm) => {
    try {
      await signIn.mutateAsync(values);
    } catch (error) {
      // O texto padrão do 401 pede para entrar na conta, e é isso que a pessoa está tentando.
      if (toApiError(error).status === UNAUTHORIZED_STATUS) {
        setError("root", { message: WRONG_PASSWORD_MESSAGE });
        return;
      }
      applyServerErrors({
        error,
        setError,
        getValues,
        fields: ["email", "password"],
      });
      return;
    }
    // Antes de navegar. Sem isto, a segunda expiração não faz nada, e a guarda usa o "ninguém entrou".
    session.release();
    await onSuccess();
  };

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-sm flex-col justify-center gap-6 p-4">
      <h1 className="text-xl font-semibold">Entrar</h1>
      {isSessionExpired && (
        <p role="status" className="text-sm text-muted-foreground">
          Sua sessão expirou. Entre de novo para continuar.
        </p>
      )}
      <form
        noValidate
        onSubmit={handleSubmit(submit)}
        className="flex min-w-0 flex-col gap-4"
      >
        <FormTextField
          control={control}
          name="email"
          label="E-mail"
          type="email"
          autoComplete="username"
        />
        <FormPasswordField
          control={control}
          name="password"
          label="Senha"
          autoComplete="current-password"
        />
        {errors.root && <FieldError errors={[errors.root]} />}
        <FormSubmitButton control={control} pendingLabel="Entrando...">
          Entrar
        </FormSubmitButton>
      </form>
    </main>
  );
}
```

## TanStack Router

```bash
yes n | npx shadcn@4.24.1 add dev-bernardofofg/ui-registry/router-guard#v0.6.1 --yes
```

```ts
// src/lib/session.ts
import { LOGIN_API_PATH, LOGIN_PATH } from "@/features/login/login.constant";
import { getQueryClient } from "@/lib/query-client";
import { createSessionExpiredHandler } from "@/lib/session-expired";
import { router } from "@/router";

export const session = createSessionExpiredHandler({
  loginPath: LOGIN_PATH,
  getQueryClient,
  // Senha errada também é 401, e não é sessão expirada.
  isPublicRequest: (url) => url.endsWith(LOGIN_API_PATH),
  onExpire: ({ returnTo }) => {
    void router.navigate({
      to: LOGIN_PATH,
      search: { returnTo: returnTo || undefined, expired: true },
      // Sem isto, a pergunta de alterações não salvas prende a pessoa em uma tela sem sessão.
      ignoreBlocker: true,
    });
  },
});
```

```ts
// src/lib/me.ts
import { queryOptions } from "@tanstack/react-query";

import {
  ME_STALE_TIME_MS,
  UNAUTHORIZED_STATUS,
} from "@/features/login/login.constant";
import { meSchema } from "@/features/login/login.schema";
import { api } from "@/lib/api";
import { toApiError } from "@/lib/api-client.error";

export const meOptions = queryOptions({
  queryKey: ["me"],
  staleTime: ME_STALE_TIME_MS,
  // null é ninguém entrou. undefined, no useQuery, é carregando.
  queryFn: async ({ signal }) => {
    try {
      return await api.get("/auth/me", { schema: meSchema, signal });
    } catch (error) {
      if (toApiError(error).status === UNAUTHORIZED_STATUS) return null;
      throw error;
    }
  },
});
```

```tsx
// src/routes/login.tsx
import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { LOGIN_PATH } from "@/features/login/login.constant";
import { LoginPage } from "@/features/login/login-page";
import { loginSearchSchema } from "@/features/login/login.schema";
import { getReturnPath } from "@/lib/router-guard";
import { createRouteSearch } from "@/lib/router-search";

export const Route = createFileRoute("/login")({
  ...createRouteSearch(loginSearchSchema),
  component: LoginRoute,
});

function LoginRoute() {
  const { returnTo, expired } = Route.useSearch();
  const navigate = useNavigate();
  return (
    <LoginPage
      isSessionExpired={expired}
      onSuccess={() =>
        navigate({
          href: getReturnPath(returnTo, { loginPath: LOGIN_PATH }),
          replace: true,
        })
      }
    />
  );
}
```

As páginas fechadas ficam em `src/routes/_app/`. A guarda é uma só, na rota de layout.

```tsx
// src/routes/_app.tsx
import { createFileRoute, Outlet } from "@tanstack/react-router";

import { LOGIN_PATH } from "@/features/login/login.constant";
import { meOptions } from "@/lib/me";
import { getQueryClient } from "@/lib/query-client";
import { requireAuth } from "@/lib/router-guard";

export const Route = createFileRoute("/_app")({
  beforeLoad: async ({ location }) => {
    // fetchQuery, e não ensureQueryData: depois do release(), o null de antes do login não vale mais.
    const user = await getQueryClient().fetchQuery(meOptions);
    requireAuth({
      isAuthenticated: user !== null,
      location,
      loginPath: LOGIN_PATH,
    });
  },
  component: Outlet,
});
```

## Next.js

A guarda fica no servidor, no `proxy.ts`. Sem o `router-guard`.

```ts
// src/lib/session.ts
import { LOGIN_API_PATH, LOGIN_PATH } from "@/features/login/login.constant";
import { getQueryClient } from "@/lib/query-client";
import { createSessionExpiredHandler } from "@/lib/session-expired";

// Com basePath no next.config, ponha o mesmo valor na variável: window.location não o acrescenta.
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const session = createSessionExpiredHandler({
  loginPath: `${BASE_PATH}${LOGIN_PATH}`,
  getQueryClient,
  // Senha errada também é 401, e não é sessão expirada.
  isPublicRequest: (url) => url.endsWith(LOGIN_API_PATH),
  onExpire: ({ returnTo }) => {
    const params = new URLSearchParams({ expired: "true" });
    // Sem o basePath: o router.replace do login o acrescenta de volta.
    if (returnTo) params.set("returnTo", returnTo.slice(BASE_PATH.length));
    window.location.assign(`${BASE_PATH}${LOGIN_PATH}?${params}`);
  },
});
```

```ts
// src/proxy.ts
import { type NextRequest, NextResponse } from "next/server";

import { LOGIN_PATH } from "@/features/login/login.constant";

// Só vê se o cookie existe: quem confere a sessão é a API. "session" é um exemplo: use o nome do seu.
export function proxy(request: NextRequest) {
  if (request.cookies.has("session")) return NextResponse.next();
  const { pathname, search } = request.nextUrl;
  // Pelo clone, e não por new URL: ele mantém o basePath.
  const url = request.nextUrl.clone();
  url.pathname = LOGIN_PATH;
  url.search = String(
    new URLSearchParams({ returnTo: `${pathname}${search}` }),
  );
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!login$|api/|_next/|.*\\.).*)"],
};
```

```ts
// src/features/login/login.util.ts
import { isSamePath, toInternalPath } from "@/lib/session-expired.util";

import { LOGIN_PATH } from "./login.constant";

// Recusa endereço de fora e o próprio login, que deixaria a pessoa nele depois de entrar.
export function toReturnPath(value: unknown) {
  const path = toInternalPath(value) || "/";
  const [pathname = ""] = path.split(/[?#]/);
  if (isSamePath(pathname, LOGIN_PATH)) return "/";
  return path;
}
```

```tsx
// src/app/login/login-screen.tsx
"use client";

import { useRouter, useSearchParams } from "next/navigation";

import { LoginPage } from "@/features/login/login-page";
import { loginSearchSchema } from "@/features/login/login.schema";
import { toReturnPath } from "@/features/login/login.util";
import { parseSearch } from "@/lib/url-state";

export function LoginScreen() {
  const router = useRouter();
  const { returnTo, expired } = parseSearch(
    loginSearchSchema,
    useSearchParams(),
  );
  return (
    <LoginPage
      isSessionExpired={expired}
      onSuccess={() => router.replace(toReturnPath(returnTo))}
    />
  );
}
```

```tsx
// src/app/login/page.tsx
import { Suspense } from "react";

import { LoginScreen } from "./login-screen";

export default function Page() {
  return (
    <Suspense>
      <LoginScreen />
    </Suspense>
  );
}
```

## Armadilhas

- Senha errada precisa de texto próprio: o padrão do 401 é "Entre na sua conta para continuar.".
- `returnTo` vem da URL, e qualquer pessoa monta um link com ele. Passe sempre por `getReturnPath` ou `toReturnPath`, que recusam endereço de fora e o próprio login.
- `returnTo` tem dois formatos quando o roteador tem `basepath`: o do `router-guard` sai sem ele, e o do `session-expired`, com ele. `navigate({ href })` acrescenta o `basepath`: em `onExpire`, tire o prefixo antes. O `loginPath` do `session-expired` leva o `basepath`, e o do `router-guard`, não.
- Sair: chame a API, depois `queryClient.clear()` e `router.invalidate()`, que roda a guarda de novo e leva ao login.
- Quem já entrou e abre `/login` vê o formulário.
- Next.js: o `proxy.ts` é da versão 16. Antes dela, o arquivo é `middleware.ts`, com a função `middleware`. O `matcher` deixa passar caminho com ponto, por causa dos arquivos: `/clientes/ana.silva` abre sem a guarda, e só a API o protege.

## Conferir

- Senha errada mostra o texto próprio, sem sair da tela. Clique duplo em Entrar faz uma chamada.
- Sem sessão, `/pagina?x=1` leva ao login e volta para ela, com a busca. Voltar não cai no login.
- `/login?returnTo=//site.com` e `/login?returnTo=/login` vão para a página inicial.
- Com `/auth/me` fora do ar, a página fechada mostra o erro em português, com "Tentar de novo".
- Sessão que cai mostra o aviso, e a segunda expiração também leva ao login.
- O gerenciador de senhas preenche os dois campos. `tsc` e build passam.
