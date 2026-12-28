import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { FormDatetimeField } from "@/components/form/form-datetime-field";
import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";
import { DemoValues } from "@/demos/demo-values";

import { MEETING_DEFAULTS } from "./form-datetime-field.demo.constant";
import type { MeetingValues } from "./form-datetime-field.demo.interface";
import { meetingSchema } from "./form-datetime-field.demo.schema";

export function MeetingForm() {
  const [sent, setSent] = useState<MeetingValues | null>(null);
  const { control, handleSubmit, reset } = useForm({
    resolver: zodResolver(meetingSchema),
    defaultValues: MEETING_DEFAULTS,
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => setSent(values))}
      className="flex min-w-0 flex-col gap-4"
    >
      <FormDatetimeField
        control={control}
        name="startsAt"
        label="Início"
        description="Horário de Brasília."
      />
      <FormDatetimeField
        control={control}
        name="reminderAt"
        label="Lembrete (opcional)"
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
