import { useForm } from "react-hook-form";

import { FormDateRangeField } from "@/components/form/form-date-range-field";
import { PERIOD_PRESETS } from "@/components/period-filter/period-filter.constant";
import { DemoState } from "@/demos/demo-state";
import { DemoValues } from "@/demos/demo-values";

import {
  RANGE_FIELD_DEFAULTS,
  RANGE_FIELD_ERRORS,
} from "./form-date-range-field.demo.constant";
import { StayForm } from "./form-date-range-field.demo.form";

export function Demo() {
  const { control } = useForm({
    defaultValues: RANGE_FIELD_DEFAULTS,
    errors: RANGE_FIELD_ERRORS,
    // Com `errors`, o React Hook Form foca o campo ao montar: a página abriria rolada até aqui.
    shouldFocusError: false,
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Interativo: envie vazio para ver o erro. Nada sai do navegador.">
        <StayForm />
      </DemoState>
      <DemoState title="Preenchido">
        <FormDateRangeField control={control} name="filled" label="Viagem" />
        <DemoValues control={control} label="Guardado" />
      </DemoState>
      <DemoState title="Vazio, com atalhos">
        <FormDateRangeField
          control={control}
          name="presets"
          label="Apuração"
          presets={PERIOD_PRESETS}
        />
      </DemoState>
      <DemoState title="Com erro">
        <FormDateRangeField control={control} name="invalid" label="Férias" />
      </DemoState>
      <DemoState title="Desabilitado">
        <FormDateRangeField
          control={control}
          name="disabled"
          label="Vigência"
          disabled
        />
      </DemoState>
    </div>
  );
}
