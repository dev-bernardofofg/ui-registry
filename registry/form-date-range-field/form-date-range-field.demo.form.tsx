import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { FormDateRangeField } from "@/components/form/form-date-range-field";
import type { IDayRange } from "@/components/period-filter/period-filter.interface";
import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";
import { DemoValues } from "@/demos/demo-values";
import { endOfBrDay, startOfBrDay } from "@/lib/date-br";

import {
  MAX_DAY,
  MAX_STAY_DAYS,
  MIN_DAY,
  STAY_DEFAULTS,
} from "./form-date-range-field.demo.constant";
import type { StayValues } from "./form-date-range-field.demo.interface";
import { staySchema } from "./form-date-range-field.demo.schema";

export function StayForm() {
  const [sent, setSent] = useState<IDayRange | null>(null);
  const { control, handleSubmit, reset, trigger } = useForm({
    mode: "onTouched",
    resolver: zodResolver(staySchema),
    defaultValues: STAY_DEFAULTS,
  });

  const handleSend = ({ stay }: StayValues) => {
    setSent({ from: startOfBrDay(stay.from), to: endOfBrDay(stay.to) });
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit(handleSend)}
      className="flex min-w-0 flex-col gap-4"
    >
      <FormDateRangeField
        control={control}
        name="stay"
        label="Hospedagem"
        description={`De 02/03/2026 a 30/04/2026, até ${MAX_STAY_DAYS} dias.`}
        min={MIN_DAY}
        max={MAX_DAY}
      />
      <div className="flex flex-wrap gap-2">
        <Button type="submit">Enviar</Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => trigger("stay", { shouldFocus: true })}
        >
          Conferir
        </Button>
        <Button type="button" variant="outline" onClick={() => reset()}>
          Restaurar
        </Button>
      </div>
      <DemoValues control={control} />
      {sent && <DemoOutput label="Enviado para a API" value={sent} />}
    </form>
  );
}
