import { zodResolver } from "@hookform/resolvers/zod";
import { useId, useState } from "react";
import { useForm } from "react-hook-form";

import { FormCheckboxGroupField } from "@/components/form/form-checkbox-group-field";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { DemoOutput } from "@/demos/demo-output";
import { DemoValues } from "@/demos/demo-values";

import {
  CHANNEL_OPTIONS,
  CHECKBOX_GROUP_FORM_DEFAULTS,
  OLD_CHANNELS,
  SAVED_CHANNELS,
} from "./form-checkbox-group-field.demo.constant";
import { checkboxGroupFormSchema } from "./form-checkbox-group-field.demo.schema";

export function CheckboxGroupForm() {
  const noteId = useId();
  const [sent, setSent] = useState<unknown>(null);
  const {
    control,
    formState: { isDirty },
    handleSubmit,
    register,
    reset,
    setValue,
  } = useForm({
    resolver: zodResolver(checkboxGroupFormSchema),
    defaultValues: CHECKBOX_GROUP_FORM_DEFAULTS,
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => setSent(values))}
      className="flex min-w-0 flex-col gap-4"
    >
      <FormCheckboxGroupField
        control={control}
        name="channels"
        label="Canais de contato"
        description="Escolha quantos quiser."
        options={CHANNEL_OPTIONS}
      />
      <Field>
        <FieldLabel htmlFor={noteId}>Observação</FieldLabel>
        <Input id={noteId} {...register("note")} />
      </Field>
      <div className="flex flex-wrap gap-2">
        <Button type="submit">Enviar</Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => reset(SAVED_CHANNELS)}
        >
          Carregar salvo
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => setValue("channels", ["app"])}
        >
          Preencher
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => setValue("channels", OLD_CHANNELS)}
        >
          Carregar antigo
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => reset(CHECKBOX_GROUP_FORM_DEFAULTS)}
        >
          Limpar
        </Button>
        <Button type="button" variant="outline" onClick={() => reset()}>
          Descartar
        </Button>
      </div>
      <DemoValues control={control} />
      <DemoOutput label="Alterado" value={isDirty} />
      {sent !== null && <DemoOutput label="Enviado" value={sent} />}
    </form>
  );
}
