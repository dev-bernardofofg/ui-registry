import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { FormAsyncComboboxField } from "@/components/form/form-async-combobox-field";
import type { IOptionSearch } from "@/components/form/form-async-combobox-field.interface";
import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";
import { DemoValues } from "@/demos/demo-values";

import { searchCustomers } from "./form-async-combobox-field.demo.api";
import { ASYNC_FORM_DEFAULTS } from "./form-async-combobox-field.demo.constant";
import { asyncFormSchema } from "./form-async-combobox-field.demo.schema";

export function AsyncComboboxForm() {
  const [canceled, setCanceled] = useState<string[]>([]);
  const [sent, setSent] = useState<unknown>(null);
  const { control, handleSubmit, reset } = useForm({
    resolver: zodResolver(asyncFormSchema),
    defaultValues: ASYNC_FORM_DEFAULTS,
  });

  const searchAndTrack = (input: IOptionSearch) => {
    input.signal.addEventListener("abort", () =>
      setCanceled((searches) => [...searches, input.search]),
    );
    return searchCustomers(input);
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => setSent(values))}
      className="flex min-w-0 flex-col gap-4"
    >
      <FormAsyncComboboxField
        control={control}
        name="customerId"
        label="Cliente"
        placeholder="Selecione o cliente"
        searchPlaceholder="Buscar por nome"
        queryKey={["demo-customers"]}
        queryFn={searchAndTrack}
      />
      <FormAsyncComboboxField
        control={control}
        name="items.0.sellerId"
        label="Vendedor"
        queryKey={["demo-sellers"]}
        queryFn={searchCustomers}
      />
      <div className="flex flex-wrap gap-2">
        <Button type="submit">Enviar</Button>
        <Button type="button" variant="outline" onClick={() => reset()}>
          Limpar
        </Button>
      </div>
      <DemoValues control={control} />
      <DemoOutput label="Buscas canceladas" value={canceled} />
      {sent !== null && <DemoOutput label="Enviado" value={sent} />}
    </form>
  );
}
