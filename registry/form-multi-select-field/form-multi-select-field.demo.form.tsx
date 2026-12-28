import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { FormMultiSelectField } from "@/components/form/form-multi-select-field";
import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";
import { DemoValues } from "@/demos/demo-values";

import {
  MAX_TOPICS,
  MULTI_SELECT_FORM_DEFAULTS,
  SAVED_TOPICS,
  TOPIC_OPTIONS,
} from "./form-multi-select-field.demo.constant";
import { multiSelectFormSchema } from "./form-multi-select-field.demo.schema";

export function MultiSelectForm() {
  const [sent, setSent] = useState<unknown>(null);
  const {
    control,
    formState: { isDirty },
    handleSubmit,
    reset,
    setValue,
  } = useForm({
    resolver: zodResolver(multiSelectFormSchema),
    defaultValues: MULTI_SELECT_FORM_DEFAULTS,
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => setSent(values))}
      className="flex min-w-0 flex-col gap-4"
    >
      <FormMultiSelectField
        control={control}
        name="topics"
        label="Assuntos"
        description="Até três."
        max={MAX_TOPICS}
        options={TOPIC_OPTIONS}
      />
      <div className="flex flex-wrap gap-2">
        <Button type="submit">Enviar</Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => reset(SAVED_TOPICS)}
        >
          Carregar salvo
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => setValue("topics", ["t-10"])}
        >
          Preencher
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => reset(MULTI_SELECT_FORM_DEFAULTS)}
        >
          Limpar
        </Button>
      </div>
      <DemoValues control={control} />
      <DemoOutput label="Alterado" value={isDirty} />
      {sent !== null && <DemoOutput label="Enviado" value={sent} />}
    </form>
  );
}
