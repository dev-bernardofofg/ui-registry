import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { FormNumberField } from "@/components/form/form-number-field";
import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";
import { DemoValues } from "@/demos/demo-values";

import {
  MAX_PERCENT,
  MAX_QUANTITY,
  NUMBER_FORM_DEFAULTS,
} from "./form-number-field.demo.constant";
import type { NumberFormOutput } from "./form-number-field.demo.interface";
import { numberFormSchema } from "./form-number-field.demo.schema";

export function NumberForm() {
  const [sent, setSent] = useState<NumberFormOutput | null>(null);
  const { control, handleSubmit, reset } = useForm({
    resolver: zodResolver(numberFormSchema),
    defaultValues: NUMBER_FORM_DEFAULTS,
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => setSent(values))}
      className="flex min-w-0 flex-col gap-4"
    >
      <FormNumberField
        control={control}
        name="quantity"
        label="Quantidade"
        description="De 1 a 10."
        min={1}
        max={MAX_QUANTITY}
      />
      <FormNumberField
        control={control}
        name="discount"
        label="Desconto"
        suffix="%"
        decimals={2}
        max={MAX_PERCENT}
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
