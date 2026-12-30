# Configurações

**Usar quando:** preferências em abas. Uma rota por aba e um formulário por rota.

**Pare antes de instalar se** o projeto usa zod 3 (avise, sem atualizar) ou já tem peça própria que atende: use a dele, conforme a regra 1 do [README](https://raw.githubusercontent.com/dev-bernardofofg/ui-registry/v0.6.1/README.md), e aproveite daqui só a ligação.

**Antes de tudo,** deixe pronta a [raiz do projeto](https://raw.githubusercontent.com/dev-bernardofofg/ui-registry/v0.6.1/recipes/project-root.md): consulta, API, avisos e roteador. É a mesma para todas as telas.

## Instalar

```bash
yes n | npx shadcn@4.24.1 add dev-bernardofofg/ui-registry/form-text-field#v0.6.1 dev-bernardofofg/ui-registry/form-submit-button#v0.6.1 dev-bernardofofg/ui-registry/form-server-errors#v0.6.1 dev-bernardofofg/ui-registry/form-query-sync#v0.6.1 dev-bernardofofg/ui-registry/form-unsaved-guard#v0.6.1 dev-bernardofofg/ui-registry/query-state#v0.6.1 --yes
npm install zod@^4 @hookform/resolvers
```

## Código

Um par de arquivos por aba. O exemplo é a aba Perfil: as outras repetem a ligação e trocam schema e campos.

```ts
// src/features/settings/profile.schema.ts
import { z } from "zod";

export const profileSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome"),
  email: z.email("E-mail inválido"),
});
```

```ts
// src/features/settings/profile.interface.ts
import type { z } from "zod";

import type { profileSchema } from "./profile.schema";

export type Profile = z.output<typeof profileSchema>;
```

```ts
// src/features/settings/profile.queries.ts
import { queryOptions } from "@tanstack/react-query";

import { api } from "@/lib/api";

import type { Profile } from "./profile.interface";
import { profileSchema } from "./profile.schema";

export const EMPTY_PROFILE: Profile = { name: "", email: "" };
export const PROFILE_FIELDS: (keyof Profile)[] = ["name", "email"];

export const profileOptions = queryOptions({
  queryKey: ["settings", "profile"],
  queryFn: ({ signal }) =>
    api.get("/settings/profile", { schema: profileSchema, signal }),
});

export const saveProfile = (values: Profile) =>
  api.put("/settings/profile", { body: values, schema: profileSchema });
```

```tsx
// src/features/settings/profile-form.tsx
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";

import { FormSubmitButton } from "@/components/form/form-submit-button";
import { FormTextField } from "@/components/form/form-text-field";
import { QueryState } from "@/components/query/query-state";
import { FieldError } from "@/components/ui/field";
import { useFormQuerySync } from "@/hooks/use-form-query-sync";
import { useUnsavedGuard } from "@/hooks/use-unsaved-guard";
import { applyServerErrors } from "@/lib/form-server-errors";

import type { Profile } from "./profile.interface";
import {
  EMPTY_PROFILE,
  PROFILE_FIELDS,
  profileOptions,
  saveProfile,
} from "./profile.queries";
import { profileSchema } from "./profile.schema";

export function ProfileForm() {
  const queryClient = useQueryClient();
  const query = useQuery(profileOptions);
  const form = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: EMPTY_PROFILE,
  });
  const { control, formState } = form;
  useFormQuerySync(form, query.data);
  useUnsavedGuard(control);

  const save = useMutation({
    mutationFn: saveProfile,
    meta: { successMessage: "Perfil salvo", errorMessage: false },
  });

  const submit = async (values: Profile) => {
    // Do formulário, e não de values: o schema tira espaços, e isso pareceria digitação nova.
    const sent = form.getValues();
    try {
      const saved = await save.mutateAsync(values);
      const typed = form.getValues();
      // Com o que a API devolveu: o formulário deixa de contar como alterado, e a guarda não pergunta.
      form.reset(saved);
      // O que a pessoa digitou enquanto salvava volta, como alteração.
      for (const name of PROFILE_FIELDS) {
        if (typed[name] === sent[name]) continue;
        form.setValue(name, typed[name], { shouldDirty: true });
      }
      queryClient.setQueryData(profileOptions.queryKey, saved);
    } catch (error) {
      applyServerErrors({
        error,
        setError: form.setError,
        getValues: form.getValues,
        fields: PROFILE_FIELDS,
      });
    }
  };

  return (
    <QueryState query={query}>
      {() => (
        <form
          noValidate
          onSubmit={form.handleSubmit(submit)}
          className="flex max-w-lg min-w-0 flex-col items-start gap-4"
        >
          <FormTextField control={control} name="name" label="Nome" />
          <FormTextField
            control={control}
            name="email"
            label="E-mail"
            type="email"
          />
          {formState.errors.root && (
            <FieldError errors={[formState.errors.root]} />
          )}
          <FormSubmitButton control={control} pendingLabel="Salvando...">
            Salvar
          </FormSubmitButton>
        </form>
      )}
    </QueryState>
  );
}
```

## TanStack Router

```tsx
// src/routes/settings.tsx
import { createFileRoute, Link, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/settings")({
  component: SettingsLayout,
});

const LINK_CLASS_NAME =
  "border-b-2 border-transparent px-3 py-2 text-sm aria-[current=page]:border-primary aria-[current=page]:font-medium";

// Links, e não Tabs: a troca é navegação, e a guarda do formulário pergunta.
function SettingsLayout() {
  return (
    <main className="flex min-w-0 flex-col gap-4 p-4">
      <h1 className="text-xl font-semibold">Configurações</h1>
      <nav aria-label="Configurações" className="flex overflow-x-auto border-b">
        <Link to="/settings/profile" className={LINK_CLASS_NAME}>
          Perfil
        </Link>
        <Link to="/settings/company" className={LINK_CLASS_NAME}>
          Empresa
        </Link>
      </nav>
      <Outlet />
    </main>
  );
}
```

```tsx
// src/routes/settings.index.tsx
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/settings/")({
  beforeLoad: () => {
    throw redirect({ to: "/settings/profile", replace: true });
  },
});
```

```tsx
// src/routes/settings.profile.tsx
import { createFileRoute } from "@tanstack/react-router";

import { ProfileForm } from "@/features/settings/profile-form";

export const Route = createFileRoute("/settings/profile")({
  component: ProfileForm,
});
```

A aba Empresa é `src/routes/settings.company.tsx`, igual, com o formulário dela.

Em Next.js, cada aba é uma `page.tsx`, com o mesmo formulário e `useBeforeUnloadGuard`, do `form-before-unload-guard`, no lugar do `useUnsavedGuard`. Lá, trocar de aba com alteração não pergunta: diga isso a quem pediu a tela.

## Armadilhas

- Não use `Tabs` com um formulário em cada aba: a aba escondida desmonta e perde o que foi digitado, sem perguntar. Com `forceMount`, sair com duas alteradas pergunta duas vezes.
- Um formulário por rota, com uma guarda. Salvou: `form.reset(saved)`, ou a pergunta aparece ao sair.
- Não use a prop `values` do `useForm` nem `reset` em `useEffect`: os dois apagam o que a pessoa digitou quando a consulta atualiza.
- `setQueryData` com a resposta evita que a aba volte com o valor antigo.

## Conferir

- `/settings` abre em Perfil, e recarregar mantém a aba. O link da aba atual tem `aria-current="page"`.
- Trocar de aba com alteração pergunta uma vez. Depois de salvar, não pergunta, e voltar à aba mostra o valor salvo.
- Mudar o e-mail enquanto o nome salva mantém o e-mail digitado, ainda por salvar.
- Erro de campo da API aparece no campo, sem toast. Clique duplo em Salvar faz uma chamada.
- 375 px sem rolagem lateral. `tsc` e build passam.
