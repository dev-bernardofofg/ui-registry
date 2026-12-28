import { useForm } from "react-hook-form";

import { FormSubmitButton } from "@/components/form/form-submit-button";
import { DemoState } from "@/demos/demo-state";

import { NAME_FORM_DEFAULTS } from "./form-submit-button.demo.constant";
import { AwaitedForm } from "./form-submit-button.demo.form";
import { MutationForm } from "./form-submit-button.demo.mutation";

export function Demo() {
  const { control } = useForm({ defaultValues: NAME_FORM_DEFAULTS });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Interativo: o envio espera a API. Nada sai do navegador.">
        <AwaitedForm />
      </DemoState>
      <DemoState title="Com mutate(), que não espera">
        <MutationForm />
      </DemoState>
      <DemoState title="Enviando">
        <FormSubmitButton control={control} isPending>
          Salvar
        </FormSubmitButton>
      </DemoState>
      <DemoState title="Sem permissão">
        <FormSubmitButton control={control} variant="outline" disabled>
          Publicar
        </FormSubmitButton>
      </DemoState>
    </div>
  );
}
