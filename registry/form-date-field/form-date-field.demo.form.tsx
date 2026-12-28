import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { FormDateField } from "@/components/form/form-date-field";
import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";
import { DemoValues } from "@/demos/demo-values";

import {
  DATE_FORM_DEFAULTS,
  MAX_DAY,
  MIN_DAY,
} from "./form-date-field.demo.constant";
import type { DateFormValues } from "./form-date-field.demo.interface";
import { dateFormSchema } from "./form-date-field.demo.schema";

export function DateForm() {
  const [sent, setSent] = useState<DateFormValues | null>(null);
  const { control, handleSubmit, reset } = useForm({
    mode: "onTouched",
    resolver: zodResolver(dateFormSchema),
    defaultValues: DATE_FORM_DEFAULTS,
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => setSent(values))}
      className="flex min-w-0 flex-col gap-4"
    >
      <FormDateField
        control={control}
        name="dueDay"
        label="Vencimento"
        description="De 02/03/2026 a 30/04/2026."
        min={MIN_DAY}
        max={MAX_DAY}
      />
      <FormDateField
        control={control}
        name="birthDay"
        label="Nascimento (opcional)"
        autoComplete="bday"
      />
      <div className="flex flex-wrap gap-2">
        <Button type="submit">Enviar</Button>
        <Button type="button" variant="outline" onClick={() => reset()}>
          Limpar
        </Button>
      </div>
      <DemoValues control={control} />
      {sent && <DemoOutput label="Enviado" value={sent} />}
    </form>
  );
}
