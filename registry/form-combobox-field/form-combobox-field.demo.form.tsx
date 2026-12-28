import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { FormComboboxField } from "@/components/form/form-combobox-field";
import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";
import { DemoValues } from "@/demos/demo-values";

import {
  CITY_OPTIONS,
  COMBOBOX_FORM_DEFAULTS,
  FILLED_CITY,
} from "./form-combobox-field.demo.constant";
import { comboboxFormSchema } from "./form-combobox-field.demo.schema";

export function ComboboxForm() {
  const [sent, setSent] = useState<unknown>(null);
  const { control, handleSubmit, reset, setValue } = useForm({
    mode: "onTouched",
    resolver: zodResolver(comboboxFormSchema),
    defaultValues: COMBOBOX_FORM_DEFAULTS,
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => setSent(values))}
      className="flex min-w-0 flex-col gap-4"
    >
      <FormComboboxField
        control={control}
        name="origin"
        label="Origem"
        options={CITY_OPTIONS}
      />
      <FormComboboxField
        control={control}
        name="address.city"
        label="Destino"
        placeholder="Selecione a cidade"
        searchPlaceholder="Buscar cidade"
        emptyText="Nenhuma cidade encontrada"
        options={CITY_OPTIONS}
      />
      <div className="flex flex-wrap gap-2">
        <Button type="submit">Enviar</Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => setValue("address.city", FILLED_CITY)}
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
