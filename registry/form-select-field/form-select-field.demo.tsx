import { useForm } from "react-hook-form";

import { FormSelectField } from "@/components/form/form-select-field";
import { DemoState } from "@/demos/demo-state";

import {
  SELECT_FIELD_DEFAULTS,
  SELECT_FIELD_ERRORS,
  STATE_OPTIONS,
} from "./form-select-field.demo.constant";
import { SelectForm } from "./form-select-field.demo.form";

export function Demo() {
  const { control } = useForm({
    defaultValues: SELECT_FIELD_DEFAULTS,
    errors: SELECT_FIELD_ERRORS,
    // Com `errors`, o React Hook Form foca o campo ao montar: a página abriria rolada até aqui.
    shouldFocusError: false,
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Interativo: envie vazio para ver o erro. Nada sai do navegador.">
        <SelectForm />
      </DemoState>
      <DemoState title="Vazio, com placeholder">
        <FormSelectField
          control={control}
          name="empty"
          label="Estado"
          placeholder="Selecione"
          options={STATE_OPTIONS}
        />
      </DemoState>
      <DemoState title="Preenchido">
        <FormSelectField
          control={control}
          name="filled"
          label="Estado de nascimento"
          options={STATE_OPTIONS}
        />
      </DemoState>
      <DemoState title="Com descrição e opção desabilitada">
        <FormSelectField
          control={control}
          name="described"
          label="Estado de entrega"
          placeholder="Selecione"
          description="Sergipe ainda não tem entrega."
          options={STATE_OPTIONS}
        />
      </DemoState>
      <DemoState title="Mais alto, com className">
        <FormSelectField
          control={control}
          name="tall"
          label="Estado da filial"
          placeholder="Selecione"
          options={STATE_OPTIONS}
          className="data-[size=default]:h-11"
        />
      </DemoState>
      <DemoState title="Com erro">
        <FormSelectField
          control={control}
          name="invalid"
          label="Estado de cobrança"
          placeholder="Selecione"
          options={STATE_OPTIONS}
        />
      </DemoState>
      <DemoState title="Desabilitado">
        <FormSelectField
          control={control}
          name="disabled"
          label="Estado da matriz"
          options={STATE_OPTIONS}
          disabled
        />
      </DemoState>
    </div>
  );
}
