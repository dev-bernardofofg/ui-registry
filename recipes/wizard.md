# Formulário em etapas

**Usar quando:** cadastro longo, dividido em etapas, com um envio no fim e aviso ao sair sem salvar.

**Pare antes de instalar se** o projeto usa zod 3 (avise, sem atualizar) ou já tem peça própria que atende: use a dele, conforme a regra 1 do [README](https://raw.githubusercontent.com/dev-bernardofofg/ui-registry/v0.5.0/README.md), e aproveite daqui só a ligação.

**Antes de tudo,** deixe pronta a [raiz do projeto](https://raw.githubusercontent.com/dev-bernardofofg/ui-registry/v0.5.0/recipes/project-root.md): consulta, API, avisos e roteador. É a mesma para todas as telas.

## Instalar

```bash
yes n | npx shadcn@4.24.1 add dev-bernardofofg/ui-registry/form-wizard#v0.5.0 dev-bernardofofg/ui-registry/form-unsaved-guard#v0.5.0 dev-bernardofofg/ui-registry/form-text-field#v0.5.0 dev-bernardofofg/ui-registry/form-number-field#v0.5.0 --yes
npm install zod@^4 @hookform/resolvers
```

## Código

```ts
// src/features/events/events.schema.ts
import { z } from "zod";

const people = (message: string) =>
  z
    .number()
    .nullable()
    .pipe(z.number(message).int().min(1, "Informe ao menos 1"));

export const eventSchema = z
  .object({
    name: z.string().trim().min(1, "Informe o nome"),
    speakers: people("Informe quantos falam"),
    seats: people("Informe os lugares"),
  })
  // path na última etapa que a regra usa. Na anterior, ela falharia com o campo seguinte vazio.
  .refine(({ speakers, seats }) => seats >= speakers, {
    path: ["seats"],
    message: "Há mais gente falando do que lugares",
  });
```

```ts
// src/features/events/events.interface.ts
import type { ReactNode } from "react";
import type { Control } from "react-hook-form";
import type { z } from "zod";

import type { IFormWizardStep } from "@/components/form/form-wizard.interface";

import type { eventSchema } from "./events.schema";

export type EventForm = z.output<typeof eventSchema>;
export type EventFormInput = z.input<typeof eventSchema>;
export type EventStep = IFormWizardStep<EventFormInput, EventForm>;

export interface ILeaveGuardProps {
  control: Control<EventFormInput, unknown, EventForm>;
}

export interface INewEventPageProps {
  guard: (control: ILeaveGuardProps["control"]) => ReactNode;
  onSaved: () => unknown;
}
```

```tsx
// src/features/events/events.steps.tsx
import { FormNumberField } from "@/components/form/form-number-field";
import { FormTextField } from "@/components/form/form-text-field";

import type { EventFormInput, EventStep } from "./events.interface";

export const EVENT_DEFAULTS: EventFormInput = {
  name: "",
  speakers: null,
  seats: null,
};

export const EVENT_STEPS: EventStep[] = [
  {
    title: "Evento",
    fields: ["name", "speakers"],
    content: (control) => (
      <>
        <FormTextField control={control} name="name" label="Nome" />
        <FormNumberField
          control={control}
          name="speakers"
          label="Quantas pessoas falam"
        />
      </>
    ),
  },
  {
    title: "Local",
    fields: ["seats"],
    content: (control) => (
      <FormNumberField control={control} name="seats" label="Lugares" />
    ),
  },
];
```

```tsx
// src/features/events/new-event-page.tsx
import { useMutation } from "@tanstack/react-query";

import { FormWizard } from "@/components/form/form-wizard";
import { api } from "@/lib/api";

import type { EventForm, INewEventPageProps } from "./events.interface";
import { eventSchema } from "./events.schema";
import { EVENT_DEFAULTS, EVENT_STEPS } from "./events.steps";

export function NewEventPage({ guard, onSaved }: INewEventPageProps) {
  const create = useMutation({
    mutationFn: (values: EventForm) => api.post("/events", { body: values }),
    meta: { successMessage: "Evento criado", errorMessage: false },
  });

  return (
    <main className="mx-auto flex w-full max-w-lg min-w-0 flex-col gap-4 p-4">
      <h1 className="text-xl font-semibold">Novo evento</h1>
      <FormWizard
        schema={eventSchema}
        defaultValues={EVENT_DEFAULTS}
        steps={EVENT_STEPS}
        submitLabel="Criar evento"
        guard={guard}
        onSubmit={async (values) => {
          await create.mutateAsync(values);
          await onSaved();
        }}
      />
    </main>
  );
}
```

## TanStack Router

```tsx
// src/features/events/leave-guard.tsx
import { useUnsavedGuard } from "@/hooks/use-unsaved-guard";

import type { ILeaveGuardProps } from "./events.interface";

export function LeaveGuard({ control }: ILeaveGuardProps) {
  useUnsavedGuard(control);
  return null;
}
```

```tsx
// src/routes/events.new.tsx
import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { LeaveGuard } from "@/features/events/leave-guard";
import { NewEventPage } from "@/features/events/new-event-page";

export const Route = createFileRoute("/events/new")({
  component: NewEventRoute,
});

function NewEventRoute() {
  const navigate = useNavigate();
  return (
    <NewEventPage
      guard={(control) => <LeaveGuard control={control} />}
      // ignoreBlocker: já salvou, e a guarda não pode perguntar.
      onSaved={() => navigate({ to: "/", ignoreBlocker: true })}
    />
  );
}
```

Em Next.js, `NewEventPage` é a mesma, e o `LeaveGuard` chama `useBeforeUnloadGuard`, do `form-before-unload-guard`, no lugar do `form-unsaved-guard`. Lá, link interno e o botão Voltar não perguntam: diga isso a quem pediu a tela.

## Armadilhas

- `refine` com `path` em etapa anterior prende a pessoa: a regra falha com o campo seguinte ainda vazio. Aponte para a última etapa que ela usa.
- O aviso ao sair vai na prop `guard`, e não no `content` das etapas: ali ele seria refeito a cada troca.
- `guard` e `content` são funções, e não componentes: hook vai dentro de um componente, como o `LeaveGuard`.
- Depois de salvar, `ignoreBlocker: true`. Sem isso, a pergunta aparece com tudo já gravado.
- Todo campo da tela entra em `fields` da etapa dele. Fora dali, Continuar não o valida.
- Recarregar perde o que foi digitado: o rascunho não é salvo.

## Conferir

- Continuar valida só a etapa. Voltar não perde nada. Mais gente falando do que lugares acusa na etapa 2.
- Sair com alteração, em qualquer etapa, pergunta uma vez. Depois de salvar, não pergunta.
- Erro de campo da API volta para a etapa do campo, sem toast. Clique duplo em Criar faz uma chamada.
- 375 px sem rolagem lateral. `tsc` e build passam.
