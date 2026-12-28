import { FormArrayField } from "@/components/form/form-array-field";
import { FormNumberField } from "@/components/form/form-number-field";
import { FormTextField } from "@/components/form/form-text-field";

import type { EventStep } from "./form-wizard.demo.interface";

const EMPTY_GUEST = { name: "" };

export const EVENT_STEPS: EventStep[] = [
  {
    title: "Evento",
    fields: ["name", "email", "limit"],
    content: (control) => (
      <>
        <FormTextField control={control} name="name" label="Nome do evento" />
        <FormTextField
          control={control}
          name="email"
          label="E-mail"
          type="email"
          description="Com usado@example.com ou erro@example.com, a API recusa no fim."
        />
        <FormNumberField
          control={control}
          name="limit"
          label="Limite de convidados"
        />
      </>
    ),
  },
  {
    title: "Convidados",
    fields: ["guests", "guests.*.name"],
    content: (control) => (
      <FormArrayField
        control={control}
        name="guests"
        label="Lista de convidados"
        itemLabel="convidado"
        emptyItem={EMPTY_GUEST}
      >
        {({ index }) => (
          <FormTextField
            control={control}
            name={`guests.${index}.name`}
            label="Nome"
          />
        )}
      </FormArrayField>
    ),
  },
  {
    title: "Detalhes",
    fields: ["notes"],
    content: (control) => (
      <FormTextField control={control} name="notes" label="Observação" />
    ),
  },
];
