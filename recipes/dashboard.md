# Painel

**Usar quando:** mostrar números de um período, em cartões, com cada bloco vindo da própria consulta.

**Pare antes de instalar se** o projeto usa zod 3 (avise, sem atualizar) ou já tem peça própria que atende: use a dele, conforme a regra 1 do [README](https://raw.githubusercontent.com/dev-bernardofofg/ui-registry/v0.6.1/README.md), e aproveite daqui só a ligação.

**Antes de tudo,** deixe pronta a [raiz do projeto](https://raw.githubusercontent.com/dev-bernardofofg/ui-registry/v0.6.1/recipes/project-root.md): consulta, API, avisos e roteador. É a mesma para todas as telas.

## Instalar

```bash
yes n | npx shadcn@4.24.1 add dev-bernardofofg/ui-registry/period-filter#v0.6.1 dev-bernardofofg/ui-registry/stat-card#v0.6.1 dev-bernardofofg/ui-registry/format-br#v0.6.1 --yes
npm install zod@^4
```

Gráfico não está aqui: use os blocos `chart-*` do registry oficial `@shadcn`, um por consulta, como os cartões.

## Código

```ts
// src/features/dashboard/dashboard.schema.ts
import { z } from "zod";

const daySchema = z.union([z.literal(""), z.iso.date()]).default("");

export const dashboardSearchSchema = z.object({
  from: daySchema,
  to: daySchema,
});

export const salesSchema = z.object({
  total: z.number(),
  changePercent: z.number().nullable(),
});

export const cancellationsSchema = z.object({ count: z.number() });
```

```ts
// src/features/dashboard/dashboard.interface.ts
import type { z } from "zod";

import type { SetSearch } from "@/lib/url-state.interface";

import type { dashboardSearchSchema } from "./dashboard.schema";

export type DashboardSearch = z.output<typeof dashboardSearchSchema>;

export interface IDashboardPageProps {
  search: DashboardSearch;
  setSearch: SetSearch<DashboardSearch>;
}
```

```ts
// src/features/dashboard/dashboard.util.ts
import { EMPTY_PERIOD } from "@/components/period-filter/period-filter.constant";
import type { IDayRange } from "@/components/period-filter/period-filter.interface";

// O schema confere cada dia, e não os dois juntos: link editado à mão chega pela metade ou invertido.
export function toPeriod({ from, to }: IDayRange): IDayRange {
  if (!from || !to || from > to) return EMPTY_PERIOD;
  return { from, to };
}
```

```ts
// src/features/dashboard/dashboard.queries.ts
import { queryOptions } from "@tanstack/react-query";

import type { IDayRange } from "@/components/period-filter/period-filter.interface";
import { api } from "@/lib/api";

import { cancellationsSchema, salesSchema } from "./dashboard.schema";

// Período vazio não vai na chamada: a API responde com o padrão dela.
const toParams = ({ from, to }: IDayRange) => ({
  from: from || undefined,
  to: to || undefined,
});

export const salesOptions = (period: IDayRange) =>
  queryOptions({
    queryKey: ["dashboard", "sales", period],
    queryFn: ({ signal }) =>
      api.get("/dashboard/sales", {
        schema: salesSchema,
        searchParams: toParams(period),
        signal,
      }),
  });

export const cancellationsOptions = (period: IDayRange) =>
  queryOptions({
    queryKey: ["dashboard", "cancellations", period],
    queryFn: ({ signal }) =>
      api.get("/dashboard/cancellations", {
        schema: cancellationsSchema,
        searchParams: toParams(period),
        signal,
      }),
  });
```

```tsx
// src/features/dashboard/dashboard-page.tsx
import { useQuery } from "@tanstack/react-query";

import { PeriodFilter } from "@/components/period-filter/period-filter";
import { StatCard } from "@/components/stat-card/stat-card";
import { formatCurrency } from "@/lib/format-br";

import type { IDashboardPageProps } from "./dashboard.interface";
import { cancellationsOptions, salesOptions } from "./dashboard.queries";
import { toPeriod } from "./dashboard.util";

export function DashboardPage({ search, setSearch }: IDashboardPageProps) {
  const period = toPeriod(search);
  const sales = useQuery(salesOptions(period));
  const cancellations = useQuery(cancellationsOptions(period));

  return (
    <main className="flex min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-semibold">Painel</h1>
        <PeriodFilter value={period} onChange={setSearch} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard
          title="Vendas"
          value={sales.data?.total}
          format={formatCurrency}
          trend={
            sales.data && {
              change: sales.data.changePercent,
              isIncreaseGood: true,
              comparedTo: "em relação ao período anterior",
            }
          }
          isLoading={sales.isLoading}
          isError={sales.isError}
        />
        <StatCard
          title="Cancelamentos"
          value={cancellations.data?.count}
          format={(value) => value.toLocaleString("pt-BR")}
          isLoading={cancellations.isLoading}
          isError={cancellations.isError}
        />
      </div>
    </main>
  );
}
```

## TanStack Router

```tsx
// src/routes/dashboard.tsx
import { createFileRoute } from "@tanstack/react-router";

import { DashboardPage } from "@/features/dashboard/dashboard-page";
import { dashboardSearchSchema } from "@/features/dashboard/dashboard.schema";
import { useSearchState } from "@/hooks/use-search-state";
import { createRouteSearch } from "@/lib/router-search";

export const Route = createFileRoute("/dashboard")({
  ...createRouteSearch(dashboardSearchSchema),
  component: DashboardRoute,
});

function DashboardRoute() {
  const [search, setSearch] = useSearchState(Route);
  return <DashboardPage search={search} setSearch={setSearch} />;
}
```

Em Next.js, `DashboardPage` é a mesma: ligue o `useUrlState`, do `url-state`, como na receita da listagem.

## Armadilhas

- Período pela metade ou invertido, vindo de um link, passa pelo schema: troque por `EMPTY_PERIOD` antes de chamar a API.
- "Limpar" manda `{ from: "", to: "" }`: trate o vazio antes de montar os parâmetros. `startOfBrDay("")`, do `date-br`, lança erro.
- Uma consulta por bloco, com `isError` em cada cartão: a falha de um não derruba os outros.
- Nada de `value={data?.total ?? 0}`: falha e espera virariam zero.
- O fim do período é inclusivo. Se a API trata como exclusivo, mande o dia seguinte.

## Conferir

- Recarregar mantém o período. `?from=2026-01-01`, sem `to`, abre com o período vazio, e a API não recebe a ponta que sobrou.
- Limpar volta ao padrão da API. Com uma consulta fora do ar, só o cartão dela mostra o erro, sem zero.
- 375 px sem rolagem lateral, em tema claro e escuro. `tsc` e build passam.
