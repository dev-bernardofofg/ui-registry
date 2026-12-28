import { useForm } from "react-hook-form";

import { FormDatetimeField } from "@/components/form/form-datetime-field";
import { DemoState } from "@/demos/demo-state";
import { DemoValues } from "@/demos/demo-values";

import {
  DATETIME_FIELD_DEFAULTS,
  DATETIME_FIELD_ERRORS,
} from "./form-datetime-field.demo.constant";
import { MeetingForm } from "./form-datetime-field.demo.form";

export function Demo() {
  const { control } = useForm({
    defaultValues: DATETIME_FIELD_DEFAULTS,
    errors: DATETIME_FIELD_ERRORS,
    // Com `errors`, o React Hook Form foca o campo ao montar: a página abriria rolada até aqui.
    shouldFocusError: false,
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Interativo: o valor guardado é o instante em UTC. Nada sai do navegador.">
        <MeetingForm />
      </DemoState>
      <DemoState title="Mesmo instante em dois fusos">
        <FormDatetimeField
          control={control}
          name="filled"
          label="Horário de Brasília"
        />
        <FormDatetimeField
          control={control}
          name="manaus"
          label="Horário de Manaus"
          timeZone="America/Manaus"
        />
        <DemoValues control={control} label="Guardado" />
      </DemoState>
      <DemoState title="Com erro">
        <FormDatetimeField control={control} name="invalid" label="Entrega" />
      </DemoState>
      <DemoState title="Desabilitado">
        <FormDatetimeField
          control={control}
          name="disabled"
          label="Pago em"
          disabled
        />
      </DemoState>
    </div>
  );
}
