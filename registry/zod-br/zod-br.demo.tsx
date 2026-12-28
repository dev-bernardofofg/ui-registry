import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { FormCurrencyField } from "@/components/form/form-currency-field";
import { FormTextField } from "@/components/form/form-text-field";
import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";
import { DemoValues } from "@/demos/demo-values";
import { maskCep, maskDocument, maskPhone } from "@/lib/format-br";

import { CUSTOMER_DEFAULTS } from "./zod-br.demo.constant";
import type { CustomerOutput } from "./zod-br.demo.interface";
import { customerSchema } from "./zod-br.demo.schema";

export function Demo() {
  const [sent, setSent] = useState<CustomerOutput | null>(null);
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(customerSchema),
    defaultValues: CUSTOMER_DEFAULTS,
  });

  return (
    <DemoState title="O campo guarda com máscara, e o schema entrega sem. Envie vazio para ver os erros.">
      <form
        noValidate
        onSubmit={handleSubmit((values) => setSent(values))}
        className="grid min-w-0 gap-4 sm:grid-cols-2"
      >
        <FormTextField
          control={control}
          name="document"
          label="CPF ou CNPJ"
          mask={maskDocument}
        />
        <FormTextField
          control={control}
          name="phone"
          label="Telefone (opcional)"
          type="tel"
          mask={maskPhone}
        />
        <FormTextField
          control={control}
          name="cep"
          label="CEP"
          inputMode="numeric"
          mask={maskCep}
        />
        <FormCurrencyField
          control={control}
          name="limit"
          label="Limite de crédito"
        />
        <div>
          <Button type="submit">Enviar</Button>
        </div>
        <div className="flex min-w-0 flex-col gap-4 sm:col-span-2">
          <DemoValues control={control} />
          {sent && <DemoOutput label="Enviado" value={sent} />}
        </div>
      </form>
    </DemoState>
  );
}
