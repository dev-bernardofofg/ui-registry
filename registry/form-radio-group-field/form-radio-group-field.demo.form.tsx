import { zodResolver } from "@hookform/resolvers/zod";
import { useId, useState } from "react";
import { useForm } from "react-hook-form";

import { FormRadioGroupField } from "@/components/form/form-radio-group-field";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { DemoOutput } from "@/demos/demo-output";
import { DemoValues } from "@/demos/demo-values";

import {
  OLD_PLAN,
  PERIOD_OPTIONS,
  PLAN_OPTIONS,
  RADIO_FORM_DEFAULTS,
} from "./form-radio-group-field.demo.constant";
import { radioFormSchema } from "./form-radio-group-field.demo.schema";

export function RadioForm() {
  const noteId = useId();
  const [sent, setSent] = useState<unknown>(null);
  const { control, handleSubmit, register, reset, setValue } = useForm({
    resolver: zodResolver(radioFormSchema),
    defaultValues: RADIO_FORM_DEFAULTS,
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => setSent(values))}
      className="flex min-w-0 flex-col gap-6"
    >
      <FormRadioGroupField
        control={control}
        name="period"
        label="Turno"
        options={PERIOD_OPTIONS}
      />
      <FormRadioGroupField
        control={control}
        name="order.plan"
        label="Plano"
        description="Dá para trocar depois."
        options={PLAN_OPTIONS}
        variant="card"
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
          onClick={() => setValue("order.plan", "team plan")}
        >
          Preencher
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => setValue("order.plan", OLD_PLAN)}
        >
          Carregar antigo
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
