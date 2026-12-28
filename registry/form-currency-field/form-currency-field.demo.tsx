import { useForm } from "react-hook-form";

import { FormCurrencyField } from "@/components/form/form-currency-field";
import { DemoState } from "@/demos/demo-state";

import {
  CURRENCY_FIELD_DEFAULTS,
  CURRENCY_FIELD_ERRORS,
} from "./form-currency-field.demo.constant";

export function Demo() {
  const { control } = useForm({
    defaultValues: CURRENCY_FIELD_DEFAULTS,
    errors: CURRENCY_FIELD_ERRORS,
    // Com `errors`, o React Hook Form foca o campo ao montar: a página abriria rolada até aqui.
    shouldFocusError: false,
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Vazio, com placeholder">
        <FormCurrencyField
          control={control}
          name="empty"
          label="Preço"
          placeholder="R$ 0,00"
        />
      </DemoState>
      <DemoState title="Preenchido">
        <FormCurrencyField control={control} name="filled" label="Salário" />
      </DemoState>
      <DemoState title="Com descrição">
        <FormCurrencyField
          control={control}
          name="described"
          label="Limite de crédito"
          description="Deixe vazio para não ter limite."
        />
      </DemoState>
      <DemoState title="Com erro">
        <FormCurrencyField
          control={control}
          name="invalid"
          label="Valor da entrada"
        />
      </DemoState>
      <DemoState title="Desabilitado">
        <FormCurrencyField
          control={control}
          name="disabled"
          label="Total"
          disabled
        />
      </DemoState>
    </div>
  );
}
