# Listagem com CRUD

**Usar quando:** lista paginada pela API, com busca, filtro, ordem, criar, editar e excluir.

**Pare antes de instalar se** o projeto usa zod 3 ou TanStack Table 8 (avise, sem atualizar) ou já tem peça própria que atende: use a dele, conforme a regra 1 do [README](https://raw.githubusercontent.com/dev-bernardofofg/ui-registry/v0.5.0/README.md), e aproveite daqui só a ligação.

**Antes de tudo,** deixe pronta a [raiz do projeto](https://raw.githubusercontent.com/dev-bernardofofg/ui-registry/v0.5.0/recipes/project-root.md): consulta, API, avisos e roteador. É a mesma para todas as telas.

## Instalar

```bash
yes n | npx shadcn@4.24.1 add dev-bernardofofg/ui-registry/crud-resource#v0.5.0 dev-bernardofofg/ui-registry/data-table-server#v0.5.0 dev-bernardofofg/ui-registry/data-table-toolbar#v0.5.0 dev-bernardofofg/ui-registry/data-table-columns-br#v0.5.0 dev-bernardofofg/ui-registry/data-table-row-actions#v0.5.0 dev-bernardofofg/ui-registry/form-dialog#v0.5.0 dev-bernardofofg/ui-registry/form-text-field#v0.5.0 dev-bernardofofg/ui-registry/form-select-field#v0.5.0 dev-bernardofofg/ui-registry/status-badge#v0.5.0 --yes
npm install zod@^4 @hookform/resolvers
```

## Código

Troque só o domínio: schema, constantes, colunas e campos. A ligação fica em `clients-page.tsx`.

```ts
// src/features/clients/clients.constant.ts
import type { IStatusOption } from "@/components/status-badge/status-badge.interface";
import { createHiddenColumnsStorage } from "@/lib/hidden-columns-storage";

import type { ClientFormInput, ClientStatus } from "./clients.interface";

export const CLIENT_STATUS = ["active", "blocked"] as const;

export const CLIENT_STATUS_BADGES = {
  active: { label: "Ativo", tone: "success" },
  blocked: { label: "Bloqueado", tone: "danger" },
} satisfies Record<ClientStatus, IStatusOption>;

export const CLIENT_STATUS_OPTIONS = CLIENT_STATUS.map((value) => ({
  value,
  label: CLIENT_STATUS_BADGES[value].label,
}));

export const EMPTY_CLIENT: ClientFormInput = {
  name: "",
  email: "",
  status: "active",
};

export const CLIENTS_TITLE_ID = "clients-title";

export const HIDEABLE_COLUMNS = [
  { id: "email", label: "E-mail" },
  { id: "status", label: "Situação" },
];

export const clientColumnsStorage = createHiddenColumnsStorage(
  "app:clients:columns",
);
```

```ts
// src/features/clients/clients.schema.ts
import { z } from "zod";

import { CLIENT_STATUS } from "./clients.constant";

export const clientSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string(),
  status: z.enum(CLIENT_STATUS),
});

export const clientListSchema = z.object({
  items: z.array(clientSchema),
  total: z.number(),
});

export const clientFormSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome"),
  email: z.email("E-mail inválido"),
  status: z.enum(CLIENT_STATUS),
});

export const statusFilterSchema = z.enum(["", ...CLIENT_STATUS]);

export const clientSearchSchema = z.object({
  q: z.string().default(""),
  status: statusFilterSchema.default(""),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(100).default(10),
  sortBy: z.string().default(""),
  isDesc: z.boolean().default(false),
});
```

```ts
// src/features/clients/clients.interface.ts
import type { z } from "zod";

import type { SetSearch } from "@/lib/url-state.interface";

import type { CLIENT_STATUS } from "./clients.constant";
import type {
  clientFormSchema,
  clientSchema,
  clientSearchSchema,
} from "./clients.schema";

export type ClientStatus = (typeof CLIENT_STATUS)[number];
export type Client = z.output<typeof clientSchema>;
export type ClientForm = z.output<typeof clientFormSchema>;
export type ClientFormInput = z.input<typeof clientFormSchema>;
export type ClientSearch = z.output<typeof clientSearchSchema>;

export interface IClientsPageProps {
  search: ClientSearch;
  setSearch: SetSearch<ClientSearch>;
}
```

```ts
// src/features/clients/clients.resource.ts
import { api } from "@/lib/api";
import { createResource } from "@/lib/crud-resource";

import {
  clientFormSchema,
  clientListSchema,
  clientSchema,
  clientSearchSchema,
} from "./clients.schema";

export const clients = createResource({
  name: "clients",
  schemas: {
    item: clientSchema,
    list: clientListSchema,
    filters: clientSearchSchema,
    create: clientFormSchema,
    update: clientFormSchema,
  },
  api: {
    list: ({ filters, signal }) =>
      api.get("/clients", { searchParams: filters, signal }),
    detail: ({ id, signal }) => api.get(`/clients/${id}`, { signal }),
    create: (data) => api.post("/clients", { body: data }),
    update: ({ id, data }) => api.put(`/clients/${id}`, { body: data }),
    remove: (id) => api.delete(`/clients/${id}`),
  },
});
```

```tsx
// src/features/clients/clients.columns.tsx
import { createDataTableColumnHelper } from "@/components/data-table/data-table.util";
import { statusColumn } from "@/components/data-table-columns-br/data-table-status-column";

import { CLIENT_STATUS_BADGES } from "./clients.constant";
import type { Client } from "./clients.interface";

const helper = createDataTableColumnHelper<Client>();

export const CLIENT_COLUMNS = helper.columns([
  helper.accessor("name", { header: "Nome", meta: { pin: "start" } }),
  helper.accessor("email", { header: "E-mail" }),
  helper.accessor(
    "status",
    statusColumn("Situação", CLIENT_STATUS_BADGES, { enableSorting: false }),
  ),
]);
```

```tsx
// src/features/clients/clients-page.tsx
import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";

import { createActionsColumn } from "@/components/data-table-row-actions/data-table-row-actions";
import { DataTableServer } from "@/components/data-table-server/data-table-server";
import {
  toTableSearch,
  toTableState,
} from "@/components/data-table-server/data-table-server.util";
import { DataTableToolbar } from "@/components/data-table-toolbar/data-table-toolbar";
import { FormDialog } from "@/components/form/form-dialog";
import { FormSelectField } from "@/components/form/form-select-field";
import { FormTextField } from "@/components/form/form-text-field";
import { Button } from "@/components/ui/button";
import { useDialogState } from "@/hooks/use-dialog-state";
import { useSafeStorage } from "@/hooks/use-safe-storage";
import { toApiError } from "@/lib/api-client.error";
import { confirm } from "@/lib/confirm";
import { ResourceGoneError } from "@/lib/crud-resource.error";

import { CLIENT_COLUMNS } from "./clients.columns";
import {
  CLIENT_STATUS_OPTIONS,
  clientColumnsStorage,
  CLIENTS_TITLE_ID,
  EMPTY_CLIENT,
  HIDEABLE_COLUMNS,
} from "./clients.constant";
import type {
  Client,
  ClientForm,
  IClientsPageProps,
} from "./clients.interface";
import { clients } from "./clients.resource";
import { clientFormSchema, statusFilterSchema } from "./clients.schema";

export function ClientsPage({ search, setSearch }: IClientsPageProps) {
  const dialog = useDialogState<Client>();
  const hiddenColumnIds = useSafeStorage(clientColumnsStorage);

  const query = useQuery({
    ...clients.list(search),
    placeholderData: keepPreviousData,
  });
  const edit = useMutation(clients.read());
  // errorMessage: false porque o dialog já mostra a falha.
  const create = useMutation({
    ...clients.create(),
    meta: { successMessage: "Cliente criado", errorMessage: false },
  });
  const update = useMutation({
    ...clients.update(),
    meta: { successMessage: "Cliente salvo", errorMessage: false },
  });
  const remove = useMutation({
    ...clients.remove(),
    meta: { successMessage: "Cliente excluído", errorMessage: false },
  });

  // A linha sai da tela, e o botão dela não pode receber o foco de volta.
  const leaveGoneRow = (error: Error) => {
    if (!(error instanceof ResourceGoneError)) return;
    dialog.returnFocusTo(CLIENTS_TITLE_ID);
  };

  const save = (values: ClientForm) => {
    if (!dialog.data) return create.mutateAsync(values);
    return update.mutateAsync(
      { id: dialog.data.id, data: values },
      { onError: leaveGoneRow },
    );
  };

  // Com o registro de agora, e não o da linha: salvar o dado antigo apagaria o que mudou depois dele.
  // O dialog abre no clique e prende o foco: aberto só na resposta, ele o tiraria de quem já digita em outro campo.
  const openEdit = (client: Client) =>
    dialog.openLoading(edit.mutateAsync(client.id, { onError: leaveGoneRow }));

  const askToRemove = async (client: Client) => {
    let isGone = false;
    const isConfirmed = await confirm({
      title: `Excluir ${client.name}?`,
      description: "Esta ação não pode ser desfeita.",
      confirmText: "Excluir",
      destructive: true,
      action: () =>
        remove.mutateAsync(client.id, {
          onError: (error) => {
            isGone = error instanceof ResourceGoneError;
          },
        }),
      getErrorMessage: (error) => toApiError(error).message,
    });
    if (!isConfirmed && !isGone) return;
    // O botão da linha sai da tela com ela. Por id, e não por ref: as colunas são montadas no render, e o
    // React Compiler recusa ref dentro delas.
    requestAnimationFrame(() =>
      document.getElementById(CLIENTS_TITLE_ID)?.focus(),
    );
  };

  const columns = [
    ...CLIENT_COLUMNS,
    createActionsColumn<Client>({
      getRowLabel: ({ name }) => `cliente ${name}`,
      actions: [
        { label: "Editar", onSelect: openEdit },
        { label: "Excluir", destructive: true, onSelect: askToRemove },
      ],
    }),
  ];

  return (
    <main className="flex min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1
          id={CLIENTS_TITLE_ID}
          tabIndex={-1}
          className="text-xl font-semibold outline-none"
        >
          Clientes
        </h1>
        <Button type="button" onClick={() => dialog.openWith()}>
          Novo cliente
        </Button>
      </div>
      <DataTableToolbar
        searchLabel="Buscar cliente"
        search={search.q}
        onSearchChange={(q) => setSearch({ q })}
        filters={[
          {
            label: "Situação",
            value: search.status,
            options: CLIENT_STATUS_OPTIONS,
            onChange: (value) =>
              setSearch({ status: statusFilterSchema.parse(value) }),
          },
        ]}
        onClear={() => setSearch({ q: "", status: "" })}
        columns={HIDEABLE_COLUMNS}
        hiddenColumnIds={hiddenColumnIds}
        onHiddenColumnIdsChange={clientColumnsStorage.set}
      />
      <DataTableServer
        caption="Clientes"
        columns={columns}
        getRowId={(client) => String(client.id)}
        hiddenColumnIds={hiddenColumnIds}
        rows={query.data?.items}
        rowCount={query.data?.total}
        state={toTableState(search)}
        onStateChange={(state, options) =>
          setSearch(toTableSearch(state), options)
        }
        isPlaceholderData={query.isPlaceholderData}
        isPageNotFound={toApiError(query.error).status === 404}
        isError={query.isError}
        onRetry={query.refetch}
      />
      <FormDialog
        dialog={dialog}
        title={
          dialog.data || dialog.isLoading ? "Editar cliente" : "Novo cliente"
        }
        schema={clientFormSchema}
        defaultValues={dialog.data || EMPTY_CLIENT}
        fields={["name", "email", "status"]}
        onSubmit={save}
      >
        {(control) => (
          <>
            <FormTextField control={control} name="name" label="Nome" />
            <FormTextField
              control={control}
              name="email"
              label="E-mail"
              type="email"
            />
            <FormSelectField
              control={control}
              name="status"
              label="Situação"
              options={CLIENT_STATUS_OPTIONS}
            />
          </>
        )}
      </FormDialog>
    </main>
  );
}
```

## TanStack Router

```tsx
// src/routes/clients.tsx
import { createFileRoute } from "@tanstack/react-router";

import { ClientsPage } from "@/features/clients/clients-page";
import { clientSearchSchema } from "@/features/clients/clients.schema";
import { useSearchState } from "@/hooks/use-search-state";
import { createRouteSearch } from "@/lib/router-search";

export const Route = createFileRoute("/clients")({
  ...createRouteSearch(clientSearchSchema),
  component: ClientsRoute,
});

function ClientsRoute() {
  const [search, setSearch] = useSearchState(Route);
  return <ClientsPage search={search} setSearch={setSearch} />;
}
```

## Next.js

Mesma tela e mesmos itens. `useSearchParams` só existe no navegador: se a `page.tsx` for do servidor e buscar a lista ela mesma, leia com `parseSearch(clientSearchSchema, await searchParams)`, do `url-state`.

```tsx
// src/app/clients/clients-screen.tsx
"use client";

import { useSearchParams } from "next/navigation";

import { ClientsPage } from "@/features/clients/clients-page";
import { clientSearchSchema } from "@/features/clients/clients.schema";
import { useUrlState } from "@/hooks/use-url-state";

export function ClientsScreen() {
  const [search, setSearch] = useUrlState(
    clientSearchSchema,
    useSearchParams(),
  );
  return <ClientsPage search={search} setSearch={setSearch} />;
}
```

```tsx
// src/app/clients/page.tsx
import { Suspense } from "react";

import { ClientsScreen } from "./clients-screen";

export default function Page() {
  return (
    <Suspense>
      <ClientsScreen />
    </Suspense>
  );
}
```

## Armadilhas

- `state={toTableState(search)}`, com a busca e o filtro dentro. Montado só com página e ordem, o total da busca anterior volta quando a API falha.
- Repasse `options` em `onStateChange`. Clique de página cria registro no histórico; busca, filtro, ordem e correção de página substituem.
- O `onChange` do filtro entrega `string`: valide com o schema antes do `setSearch`.
- `errorMessage: false` nas três mutations. Sem isso, a falha aparece no dialog e no toast.
- Não some `invalidates` do `mutation-toast`: o `crud-resource` já busca a lista, e o dialog ficaria preso esperando por ela.
- Editar abre com `dialog.openLoading(...)` e `clients.read()`, que busca o registro no clique, e nunca com a linha: ela pode ser de antes de uma edição sua ou de outra pessoa. Falha na busca vira toast, e o dialog fecha. Não abra o dialog no `onSuccess`: ele roubaria o foco de quem já digita na busca, e o texto iria para o registro. API sem rota de detalhe: abra com a linha (`dialog.openWith(client)`). O `crud-resource` já põe na linha o que você salvou, e só a edição de outra pessoa pode se perder: diga isso a quem pediu a tela.
- Campo com máscara, como CNPJ: some `format-br` e `zod-br` ao comando. Campo com `mask={maskCnpj}`, schema do formulário com `cnpj()`, que entrega só os dígitos, e coluna com `helper.accessor("cnpj", documentColumn("CNPJ"))`, do `data-table-columns-br`. Em `defaultValues`, `{ ...dialog.data, cnpj: formatCnpj(dialog.data.cnpj) }`: sem máscara, redigitar o mesmo número já conta como alteração. Na busca, pontuação de CNPJ não acha dígitos: na chamada `list`, passe `q` por `normalizeDocument` quando `isValidCnpj(q)`.
- Exportar CSV: `query.data.items` é só a página. Peça à API a lista inteira do filtro e baixe com `toCsv({ rows, columns: CLIENT_CSV_COLUMNS })`, com `CLIENT_CSV_COLUMNS = toCsvColumns(CLIENT_COLUMNS)` ao lado das colunas, do `data-table-columns-br`. Lista grande demais: a API gera o arquivo, e a tela usa o `download-file`.
- `sortBy` vem da URL: a API confere contra uma lista de colunas aceitas.

## Conferir

- Recarregar mantém busca, filtro, ordem e página. Da página 2, Voltar vai à 1. Buscar na página 3 volta à 1.
- Excluir o último registro da última página mostra a anterior, com o foco no título.
- Excluir com falha: um aviso só, com o dialog aberto. Erro de campo ao salvar aparece no campo, sem toast.
- Buscar com a API fora do ar mostra o erro, sem o total antigo.
- Com a API lenta, Editar abre o dialog na hora, com o foco no primeiro campo quando o registro chega. `Esc` desiste.
- Clique duplo em Salvar faz uma ação só. Com a lista lenta, salvar o nome, reabrir e mudar só o e-mail mantém o nome novo.
- Excluir ou editar o que outra pessoa já excluiu avisa e atualiza a lista, com o foco no título.
- 375 px sem rolagem lateral, em tema claro e escuro. `tsc` e build passam.
