import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { FormArrayField } from "@/components/form/form-array-field";
import { FormNumberField } from "@/components/form/form-number-field";
import { FormTextField } from "@/components/form/form-text-field";
import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";

import {
  EMPTY_ORDER_ITEM,
  MAX_ITEMS,
  ORDER_DEFAULTS,
} from "./form-array-field.demo.constant";
import type { OrderFormOutput } from "./form-array-field.demo.interface";
import { orderFormSchema } from "./form-array-field.demo.schema";

export function OrderForm() {
  const [sent, setSent] = useState<OrderFormOutput | null>(null);
  const { control, handleSubmit, reset } = useForm({
    resolver: zodResolver(orderFormSchema),
    defaultValues: ORDER_DEFAULTS,
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => setSent(values))}
      className="flex min-w-0 flex-col gap-4"
    >
      <FormTextField control={control} name="customer" label="Cliente" />
      <FormArrayField
        control={control}
        name="items"
        label="Produtos"
        itemLabel="produto"
        description="Até 3 produtos."
        emptyItem={EMPTY_ORDER_ITEM}
        max={MAX_ITEMS}
      >
        {({ index }) => (
          <>
            <FormTextField
              control={control}
              name={`items.${index}.product`}
              label="Produto"
            />
            <FormNumberField
              control={control}
              name={`items.${index}.quantity`}
              label="Quantidade"
            />
          </>
        )}
      </FormArrayField>
      <FormTextField control={control} name="notes" label="Observação" />
      <div className="flex flex-wrap gap-2">
        <Button type="submit">Enviar pedido</Button>
        <Button type="button" variant="outline" onClick={() => reset()}>
          Desfazer
        </Button>
      </div>
      {sent && <DemoOutput label="Pedido enviado" value={sent} />}
    </form>
  );
}
