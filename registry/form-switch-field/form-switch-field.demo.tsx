import { useForm } from "react-hook-form";

import { FormSwitchField } from "@/components/form/form-switch-field";
import { DemoState } from "@/demos/demo-state";

import {
  SWITCH_FIELD_DEFAULTS,
  SWITCH_FIELD_ERRORS,
} from "./form-switch-field.demo.constant";
import { SwitchForm } from "./form-switch-field.demo.form";

export function Demo() {
  const { control } = useForm({
    defaultValues: SWITCH_FIELD_DEFAULTS,
    errors: SWITCH_FIELD_ERRORS,
    // Com `errors`, o React Hook Form foca o campo ao montar: a página abriria rolada até aqui.
    shouldFocusError: false,
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Interativo: envie desligado para ver o erro. Nada sai do navegador.">
        <SwitchForm />
      </DemoState>
      <DemoState title="Desligado">
        <FormSwitchField control={control} name="empty" label="Cliente ativo" />
      </DemoState>
      <DemoState title="Ligado">
        <FormSwitchField
          control={control}
          name="filled"
          label="Aceita entregas"
        />
      </DemoState>
      <DemoState title="Com descrição">
        <FormSwitchField
          control={control}
          name="described"
          label="Receber avisos"
          description="Um e-mail por semana, no máximo."
        />
      </DemoState>
      <DemoState title="Com erro">
        <FormSwitchField
          control={control}
          name="invalid"
          label="Confirmação em duas etapas"
        />
      </DemoState>
      <DemoState title="Desabilitado">
        <FormSwitchField
          control={control}
          name="disabled"
          label="Conta verificada"
          disabled
        />
      </DemoState>
    </div>
  );
}
