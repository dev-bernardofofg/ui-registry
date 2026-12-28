import { useForm } from "react-hook-form";

import { FormCheckboxGroupField } from "@/components/form/form-checkbox-group-field";
import { DemoState } from "@/demos/demo-state";

import {
  CHANNEL_OPTIONS,
  CHECKBOX_GROUP_FIELD_DEFAULTS,
  CHECKBOX_GROUP_FIELD_ERRORS,
} from "./form-checkbox-group-field.demo.constant";
import { CheckboxGroupForm } from "./form-checkbox-group-field.demo.form";

export function Demo() {
  const { control } = useForm({
    defaultValues: CHECKBOX_GROUP_FIELD_DEFAULTS,
    errors: CHECKBOX_GROUP_FIELD_ERRORS,
    shouldFocusError: false,
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Interativo: envie vazio para ver o erro. Nada sai do navegador.">
        <CheckboxGroupForm />
      </DemoState>
      <DemoState title="Vazio, lado a lado">
        <FormCheckboxGroupField
          control={control}
          name="empty"
          label="Avisos"
          options={CHANNEL_OPTIONS}
          className="sm:grid sm:grid-cols-2"
        />
      </DemoState>
      <DemoState title="Preenchido">
        <FormCheckboxGroupField
          control={control}
          name="filled"
          label="Cobrança"
          options={CHANNEL_OPTIONS}
        />
      </DemoState>
      <DemoState title="Com erro">
        <FormCheckboxGroupField
          control={control}
          name="invalid"
          label="Suporte"
          options={CHANNEL_OPTIONS}
        />
      </DemoState>
      <DemoState title="Valor salvo que saiu das opções">
        <FormCheckboxGroupField
          control={control}
          name="old"
          label="Lembretes"
          options={CHANNEL_OPTIONS}
        />
      </DemoState>
      <DemoState title="Desabilitado">
        <FormCheckboxGroupField
          control={control}
          name="disabled"
          label="Segurança"
          options={CHANNEL_OPTIONS}
          disabled
        />
      </DemoState>
    </div>
  );
}
