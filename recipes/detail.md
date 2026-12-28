# Detalhe

**Usar quando:** ver um registro inteiro, com ações como excluir, conforme a permissão.

**Pare antes de instalar se** o projeto usa zod 3 (avise, sem atualizar) ou já tem peça própria que atende: use a dele, conforme a regra 1 do [README](https://raw.githubusercontent.com/dev-bernardofofg/ui-registry/v0.5.0/README.md), e aproveite daqui só a ligação.

**Antes de tudo,** deixe pronta a [raiz do projeto](https://raw.githubusercontent.com/dev-bernardofofg/ui-registry/v0.5.0/recipes/project-root.md): consulta, API, avisos e roteador. É a mesma para todas as telas.

## Instalar

```bash
yes n | npx shadcn@4.24.1 add dev-bernardofofg/ui-registry/crud-resource#v0.5.0 dev-bernardofofg/ui-registry/query-state#v0.5.0 dev-bernardofofg/ui-registry/detail-list#v0.5.0 dev-bernardofofg/ui-registry/status-badge#v0.5.0 dev-bernardofofg/ui-registry/permission-gate#v0.5.0 --yes
npm install zod@^4
```

## Código

Com a receita de login no projeto, o `meOptions` é o de `src/lib/me.ts`: some `role` ao `meSchema` e use-o aqui. Dois com a chave `["me"]` e schemas diferentes trocam o dado um do outro.

Com a listagem já feita, `clients.schema.ts` e `clients.resource.ts` são os dela: não crie outros.

```ts
// src/features/clients/clients.schema.ts
import { z } from "zod";

export const clientSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string().nullable(),
  status: z.enum(["active", "blocked"]),
});

export const clientFormSchema = clientSchema.omit({ id: true });
```

```ts
// src/features/clients/clients.resource.ts
import { z } from "zod";

import { api } from "@/lib/api";
import { createResource } from "@/lib/crud-resource";

import { clientFormSchema, clientSchema } from "./clients.schema";

export const clients = createResource({
  name: "clients",
  schemas: {
    item: clientSchema,
    list: z.array(clientSchema),
    filters: z.object({}),
    create: clientFormSchema,
    update: clientFormSchema,
  },
  api: {
    list: ({ signal }) => api.get("/clients", { signal }),
    detail: ({ id, signal }) => api.get(`/clients/${id}`, { signal }),
    create: (data) => api.post("/clients", { body: data }),
    update: ({ id, data }) => api.put(`/clients/${id}`, { body: data }),
    remove: (id) => api.delete(`/clients/${id}`),
  },
});
```

```ts
// src/features/clients/clients.interface.ts
import type { z } from "zod";

import type { clientSchema } from "./clients.schema";

export type Client = z.output<typeof clientSchema>;

export interface IClientDetailPageProps {
  clientId: string;
  // Leva para a lista: o registro não existe mais.
  onRemoved: () => unknown;
}
```

```ts
// src/lib/access.ts
import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";

import { api } from "@/lib/api";
import { createPermissions } from "@/lib/permissions";
import type { IUser } from "@/lib/access.interface";

const userSchema = z.object({ role: z.enum(["manager", "viewer"]) });

export const meOptions = queryOptions({
  queryKey: ["me"],
  queryFn: ({ signal }) => api.get("/auth/me", { schema: userSchema, signal }),
});

export const { can, getAccess } = createPermissions({
  rules: { "client:remove": (user: IUser) => user.role === "manager" },
});
```

```ts
// src/lib/access.interface.ts
export interface IUser {
  role: "manager" | "viewer";
}
```

```tsx
// src/features/clients/client-detail-page.tsx
import { useMutation, useQuery } from "@tanstack/react-query";

import { DetailList } from "@/components/detail-list/detail-list";
import { PermissionGate } from "@/components/permission-gate/permission-gate";
import { QueryState } from "@/components/query/query-state";
import { createStatusBadge } from "@/components/status-badge/status-badge";
import { Button } from "@/components/ui/button";
import { getAccess, meOptions } from "@/lib/access";
import { toApiError } from "@/lib/api-client.error";
import { confirm } from "@/lib/confirm";

import { CLIENT_STATUS_BADGES } from "./clients.constant";
import type { Client, IClientDetailPageProps } from "./clients.interface";
import { clients } from "./clients.resource";

const ClientStatusBadge = createStatusBadge(CLIENT_STATUS_BADGES);

export function ClientDetailPage({
  clientId,
  onRemoved,
}: IClientDetailPageProps) {
  const query = useQuery(clients.detail(clientId));
  const me = useQuery(meOptions);
  const remove = useMutation({
    ...clients.remove(),
    meta: { successMessage: "Cliente excluído", errorMessage: false },
  });

  // undefined é carregando, e null é sem sessão. Com erro, undefined carregaria para sempre.
  const user = me.isError ? null : me.data;

  const askToRemove = async (client: Client) => {
    const isConfirmed = await confirm({
      title: `Excluir ${client.name}?`,
      description: "Esta ação não pode ser desfeita.",
      confirmText: "Excluir",
      destructive: true,
      action: () => remove.mutateAsync(client.id),
      getErrorMessage: (error) => toApiError(error).message,
    });
    if (isConfirmed) await onRemoved();
  };

  // Antes do QueryState: ele ofereceria tentar de novo o que não existe.
  if (toApiError(query.error).status === 404) {
    return (
      <main className="p-4">
        <h1 className="text-xl font-semibold">Cliente não encontrado</h1>
        <p className="text-sm text-muted-foreground">
          Ele pode ter sido excluído. Confira o endereço.
        </p>
      </main>
    );
  }

  return (
    <main className="p-4">
      <QueryState
        query={query}
        getErrorMessage={(error) => toApiError(error).message}
      >
        {(client) => (
          <div className="flex min-w-0 flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-xl font-semibold">{client.name}</h1>
              <PermissionGate access={getAccess(user, "client:remove")}>
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => askToRemove(client)}
                >
                  Excluir
                </Button>
              </PermissionGate>
            </div>
            <DetailList
              items={[
                { label: "E-mail", value: client.email },
                {
                  label: "Situação",
                  value: <ClientStatusBadge status={client.status} />,
                },
              ]}
            />
          </div>
        )}
      </QueryState>
    </main>
  );
}
```

```ts
// src/features/clients/clients.constant.ts
import type { IStatusOption } from "@/components/status-badge/status-badge.interface";

import type { Client } from "./clients.interface";

export const CLIENT_STATUS_BADGES = {
  active: { label: "Ativo", tone: "success" },
  blocked: { label: "Bloqueado", tone: "danger" },
} satisfies Record<Client["status"], IStatusOption>;
```

## TanStack Router

A rota `/clients` é a da listagem.

```tsx
// src/routes/clients_.$clientId.tsx
import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { ClientDetailPage } from "@/features/clients/client-detail-page";

export const Route = createFileRoute("/clients_/$clientId")({
  component: ClientDetailRoute,
});

function ClientDetailRoute() {
  const { clientId } = Route.useParams();
  const navigate = useNavigate();
  return (
    <ClientDetailPage
      key={clientId}
      clientId={clientId}
      onRemoved={() => navigate({ to: "/clients", replace: true })}
    />
  );
}
```

Em Next.js, `ClientDetailPage` é a mesma, em um arquivo com `"use client"`: `clientId` vem de `useParams()`, e `onRemoved`, de `router.replace("/clients")`.

## Armadilhas

- 404 antes do `QueryState`: ele mostra "Tentar de novo", que não resolve registro que não existe.
- Permissão: `undefined` é sessão carregando, e `null` é ninguém entrou. Passe `null` se a busca da sessão falhar.
- Navegue depois do `await confirm(...)`, e não dentro de `action`: o dialog precisa fechar antes de a tela sair.
- Não invalide o detalhe depois de excluir: o `crud-resource` já o tira do cache sem buscar de novo, o que daria 404.
- `replace: true` ao sair: sem ele, Voltar abre o registro excluído.
- Esconder o botão não protege nada: a API confere a permissão de novo.

## Conferir

- Registro que não existe mostra "não encontrado", sem "Tentar de novo". API fora do ar mostra o erro, com o botão.
- Quem não pode excluir não vê o botão, nem por um instante. Enquanto a sessão carrega, ele não aparece.
- Excluir leva à lista, e Voltar não volta ao registro. Falha ao excluir: um aviso só, com o dialog aberto.
- Campo vazio aparece como `—`. 375 px sem rolagem lateral. `tsc` e build passam.
