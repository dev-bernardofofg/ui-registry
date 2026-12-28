import { useForm } from "react-hook-form";

import { FormRadioGroupField } from "@/components/form/form-radio-group-field";
import { DemoState } from "@/demos/demo-state";

import {
  PERIOD_OPTIONS,
  RADIO_FIELD_DEFAULTS,
  RADIO_FIELD_ERRORS,
} from "./form-radio-group-field.demo.constant";
import { RadioForm } from "./form-radio-group-field.demo.form";

export function Demo() {
  const { control } = useForm({
    defaultValues: RADIO_FIELD_DEFAULTS,
    errors: RADIO_FIELD_ERRORS,
    shouldFocusError: false,
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Interativo: envie vazio para ver o erro. Nada sai do navegador.">
        <RadioForm />
      </DemoState>
      <DemoState title="Vazio, lado a lado">
        <FormRadioGroupField
          control={control}
          name="empty"
          label="Turno preferido"
          options={PERIOD_OPTIONS}
          className="sm:grid-cols-3"
        />
      </DemoState>
      <DemoState title="Preenchido">
        <FormRadioGroupField
          control={control}
          name="filled"
          label="Turno da aula"
          options={PERIOD_OPTIONS}
        />
      </DemoState>
      <DemoState title="Com erro">
        <FormRadioGroupField
          control={control}
          name="invalid"
          label="Turno da visita"
          options={PERIOD_OPTIONS}
        />
      </DemoState>
      <DemoState title="Desabilitado">
        <FormRadioGroupField
          control={control}
          name="disabled"
          label="Turno contratado"
          options={PERIOD_OPTIONS}
          variant="card"
          disabled
        />
      </DemoState>
    </div>
  );
}
