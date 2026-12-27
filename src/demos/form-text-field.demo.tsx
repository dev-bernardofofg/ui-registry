import { useForm } from "react-hook-form";

import { FormTextField } from "@/components/form/form-text-field";

import { TEXT_FIELD_DEFAULTS, TEXT_FIELD_ERRORS } from "./demo.constant";
import { DemoState } from "./demo-state";

export function Demo() {
  const { control } = useForm({
    defaultValues: TEXT_FIELD_DEFAULTS,
    errors: TEXT_FIELD_ERRORS,
    // Com `errors`, o React Hook Form foca o campo ao montar: a página abriria rolada até aqui.
    shouldFocusError: false,
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Vazio, com placeholder">
        <FormTextField
          control={control}
          name="empty"
          label="Cidade"
          placeholder="Recife"
        />
      </DemoState>
      <DemoState title="Preenchido">
        <FormTextField control={control} name="filled" label="Nome" />
      </DemoState>
      <DemoState title="Com descrição">
        <FormTextField
          control={control}
          name="described"
          label="Site"
          type="url"
          description="Comece com https://"
        />
      </DemoState>
      <DemoState title="Senha">
        <FormTextField
          control={control}
          name="password"
          label="Senha"
          type="password"
          autoComplete="new-password"
        />
      </DemoState>
      <DemoState title="Com erro">
        <FormTextField
          control={control}
          name="invalid"
          label="E-mail"
          type="email"
        />
      </DemoState>
      <DemoState title="Desabilitado">
        <FormTextField
          control={control}
          name="disabled"
          label="E-mail de acesso"
          type="email"
          disabled
        />
      </DemoState>
    </div>
  );
}
