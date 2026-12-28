import { useForm } from "react-hook-form";

import { FormCheckboxField } from "@/components/form/form-checkbox-field";
import { DemoState } from "@/demos/demo-state";

import {
  CHECKBOX_FIELD_DEFAULTS,
  CHECKBOX_FIELD_ERRORS,
} from "./form-checkbox-field.demo.constant";
import { CheckboxForm } from "./form-checkbox-field.demo.form";

export function Demo() {
  const { control } = useForm({
    defaultValues: CHECKBOX_FIELD_DEFAULTS,
    errors: CHECKBOX_FIELD_ERRORS,
    shouldFocusError: false,
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Interativo: envie sem aceitar para ver o erro. Nada sai do navegador.">
        <CheckboxForm />
      </DemoState>
      <DemoState title="Desmarcado, com descrição">
        <FormCheckboxField
          control={control}
          name="empty"
          label="Endereço de entrega igual ao de cobrança"
          description="Desmarque para informar outro endereço."
        />
      </DemoState>
      <DemoState title="Marcado">
        <FormCheckboxField
          control={control}
          name="filled"
          label="Enviar cópia para mim"
        />
      </DemoState>
      <DemoState title="Com erro">
        <FormCheckboxField
          control={control}
          name="invalid"
          label="Li o contrato"
        />
      </DemoState>
      <DemoState title="Desabilitado">
        <FormCheckboxField
          control={control}
          name="disabled"
          label="Avisos de segurança"
          description="Sempre ativos."
          disabled
        />
      </DemoState>
    </div>
  );
}
