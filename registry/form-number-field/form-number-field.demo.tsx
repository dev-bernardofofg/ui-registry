import { useForm } from "react-hook-form";

import { FormNumberField } from "@/components/form/form-number-field";
import { DemoState } from "@/demos/demo-state";

import {
  MIN_TEMPERATURE,
  NUMBER_FIELD_DEFAULTS,
  NUMBER_FIELD_ERRORS,
} from "./form-number-field.demo.constant";
import { NumberForm } from "./form-number-field.demo.form";

export function Demo() {
  const { control } = useForm({
    defaultValues: NUMBER_FIELD_DEFAULTS,
    errors: NUMBER_FIELD_ERRORS,
    // Com `errors`, o React Hook Form foca o campo ao montar: a página abriria rolada até aqui.
    shouldFocusError: false,
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Interativo: envie vazio para ver o erro. Nada sai do navegador.">
        <NumberForm />
      </DemoState>
      <DemoState title="Vazio, com placeholder">
        <FormNumberField
          control={control}
          name="empty"
          label="Estoque"
          placeholder="0"
        />
      </DemoState>
      <DemoState title="Preenchido">
        <FormNumberField control={control} name="filled" label="Capacidade" />
      </DemoState>
      <DemoState title="Com unidade e casa decimal">
        <FormNumberField
          control={control}
          name="weight"
          label="Peso"
          suffix="kg"
          decimals={1}
        />
      </DemoState>
      <DemoState title="Com negativo">
        <FormNumberField
          control={control}
          name="temperature"
          label="Temperatura mínima"
          suffix="°C"
          min={MIN_TEMPERATURE}
        />
      </DemoState>
      <DemoState title="Com erro">
        <FormNumberField control={control} name="invalid" label="Idade" />
      </DemoState>
      <DemoState title="Desabilitado">
        <FormNumberField
          control={control}
          name="disabled"
          label="Comissão"
          suffix="%"
          decimals={2}
          disabled
        />
      </DemoState>
    </div>
  );
}
