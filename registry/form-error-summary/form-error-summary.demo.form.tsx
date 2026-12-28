import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { FormCheckboxField } from "@/components/form/form-checkbox-field";
import { FormComboboxField } from "@/components/form/form-combobox-field";
import { FormDateField } from "@/components/form/form-date-field";
import { FormErrorSummary } from "@/components/form/form-error-summary";
import { FormTextField } from "@/components/form/form-text-field";
import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";

import {
  CATEGORY_OPTIONS,
  EVENT_FORM_DEFAULTS,
  EVENT_LABELS,
  SERVER_ERROR_TEXT,
} from "./form-error-summary.demo.constant";
import { eventFormSchema } from "./form-error-summary.demo.schema";

export function EventForm() {
  const [isEmailVisible, setIsEmailVisible] = useState(false);
  const [sentCount, setSentCount] = useState(0);
  const { control, handleSubmit, setError, setFocus } = useForm({
    resolver: zodResolver(eventFormSchema),
    defaultValues: EVENT_FORM_DEFAULTS,
    // Quem recebe o foco é o resumo.
    shouldFocusError: false,
  });

  const save = handleSubmit(() => {
    setSentCount((count) => count + 1);
    // A API recusa o primeiro envio.
    if (sentCount === 0) setError("root", { message: SERVER_ERROR_TEXT });
  });

  return (
    <form noValidate onSubmit={save} className="flex min-w-0 flex-col gap-4">
      <FormErrorSummary
        control={control}
        labels={EVENT_LABELS}
        onSelect={setFocus}
      />
      <FormTextField control={control} name="title" label="Título" />
      {/* Entra depois na tela: a ordem da lista não pode ser a de montagem. */}
      {isEmailVisible && (
        <FormTextField
          control={control}
          name="email"
          label="E-mail"
          type="email"
        />
      )}
      <FormComboboxField
        control={control}
        name="category"
        label="Categoria"
        options={CATEGORY_OPTIONS}
      />
      <FormDateField control={control} name="startsAt" label="Início" />
      <FormDateField control={control} name="endsAt" label="Fim" />
      <FormTextField
        control={control}
        name="guests.0.name"
        label="Nome do convidado 1"
      />
      <FormTextField
        control={control}
        name="guests.1.name"
        label="Nome do convidado 2"
      />
      <FormCheckboxField
        control={control}
        name="acceptsTerms"
        label="Li e aceito os termos"
      />
      <div className="flex flex-wrap gap-2">
        <Button type="submit">Criar evento</Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => setIsEmailVisible(true)}
        >
          Mostrar e-mail
        </Button>
      </div>
      <DemoOutput label="Envios" value={sentCount} />
    </form>
  );
}
