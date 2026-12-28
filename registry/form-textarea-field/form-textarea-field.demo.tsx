import { useForm } from "react-hook-form";

import { FormTextareaField } from "@/components/form/form-textarea-field";
import { DemoState } from "@/demos/demo-state";

import {
  TEXTAREA_FIELD_DEFAULTS,
  TEXTAREA_FIELD_ERRORS,
} from "./form-textarea-field.demo.constant";

export function Demo() {
  const { control } = useForm({
    defaultValues: TEXTAREA_FIELD_DEFAULTS,
    errors: TEXTAREA_FIELD_ERRORS,
    // Com `errors`, o React Hook Form foca o campo ao montar: a página abriria rolada até aqui.
    shouldFocusError: false,
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Vazio, com placeholder">
        <FormTextareaField
          control={control}
          name="empty"
          label="Observações"
          placeholder="Escreva aqui"
        />
      </DemoState>
      <DemoState title="Preenchido">
        <FormTextareaField control={control} name="filled" label="Descrição" />
      </DemoState>
      <DemoState title="Com descrição">
        <FormTextareaField
          control={control}
          name="described"
          label="Mensagem"
          description="A equipe responde por e-mail."
          rows={4}
        />
      </DemoState>
      <DemoState title="Com erro">
        <FormTextareaField
          control={control}
          name="invalid"
          label="Motivo do cancelamento"
        />
      </DemoState>
      <DemoState title="Desabilitado">
        <FormTextareaField
          control={control}
          name="disabled"
          label="Resposta"
          disabled
        />
      </DemoState>
    </div>
  );
}
