import { zodResolver } from "@hookform/resolvers/zod";
import { useId, useState } from "react";
import { useForm } from "react-hook-form";

import { FormCheckboxField } from "@/components/form/form-checkbox-field";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { DemoOutput } from "@/demos/demo-output";
import { DemoValues } from "@/demos/demo-values";

import { CHECKBOX_FORM_DEFAULTS } from "./form-checkbox-field.demo.constant";
import { checkboxFormSchema } from "./form-checkbox-field.demo.schema";

export function CheckboxForm() {
  const noteId = useId();
  const [sent, setSent] = useState<unknown>(null);
  const { control, handleSubmit, register, reset, setValue } = useForm({
    resolver: zodResolver(checkboxFormSchema),
    defaultValues: CHECKBOX_FORM_DEFAULTS,
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => setSent(values))}
      className="flex min-w-0 flex-col gap-4"
    >
      <FormCheckboxField
        control={control}
        name="contact.news"
        label="Receber novidades por e-mail"
      />
      <FormCheckboxField
        control={control}
        name="terms"
        label={
          <>
            Li e aceito os <a href="#termos">termos de uso</a> e a política de
            privacidade
          </>
        }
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
          onClick={() => setValue("terms", true)}
        >
          Preencher
        </Button>
        <Button type="button" variant="outline" onClick={() => reset()}>
          Limpar
        </Button>
      </div>
      <DemoValues control={control} />
      {sent !== null && <DemoOutput label="Enviado" value={sent} />}
    </form>
  );
}
