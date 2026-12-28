import { zodResolver } from "@hookform/resolvers/zod";
import { useId, useState } from "react";
import { useForm } from "react-hook-form";

import { FormSwitchField } from "@/components/form/form-switch-field";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { DemoOutput } from "@/demos/demo-output";
import { DemoValues } from "@/demos/demo-values";

import { SWITCH_FORM_DEFAULTS } from "./form-switch-field.demo.constant";
import { switchFormSchema } from "./form-switch-field.demo.schema";

export function SwitchForm() {
  const noteId = useId();
  const [sent, setSent] = useState<unknown>(null);
  const { control, handleSubmit, register, reset } = useForm({
    resolver: zodResolver(switchFormSchema),
    defaultValues: SWITCH_FORM_DEFAULTS,
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => setSent(values))}
      className="flex min-w-0 flex-col gap-4"
    >
      <FormSwitchField
        control={control}
        name="isBackedUp"
        label="Cópia de segurança"
      />
      <Field>
        <FieldLabel htmlFor={noteId}>Observação</FieldLabel>
        <Input id={noteId} {...register("note")} />
      </Field>
      <div className="flex flex-wrap gap-2">
        <Button type="submit">Enviar</Button>
        <Button type="button" variant="outline" onClick={() => reset()}>
          Limpar
        </Button>
      </div>
      <DemoValues control={control} />
      {sent !== null && <DemoOutput label="Enviado" value={sent} />}
    </form>
  );
}
