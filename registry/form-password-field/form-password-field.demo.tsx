import { useForm } from "react-hook-form";

import { FormPasswordField } from "@/components/form/form-password-field";
import { DemoState } from "@/demos/demo-state";

import {
  PASSWORD_FIELD_DEFAULTS,
  PASSWORD_FIELD_ERRORS,
} from "./form-password-field.demo.constant";
import { PasswordForm } from "./form-password-field.demo.form";

export function Demo() {
  const { control } = useForm({
    defaultValues: PASSWORD_FIELD_DEFAULTS,
    errors: PASSWORD_FIELD_ERRORS,
    shouldFocusError: false,
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Interativo: envie vazio para ver o erro. Nada sai do navegador.">
        <PasswordForm />
      </DemoState>
      <DemoState title="Vazio, com descrição">
        <FormPasswordField
          control={control}
          name="empty"
          label="Senha de acesso"
          autoComplete="current-password"
          description="A mesma do aplicativo."
        />
      </DemoState>
      <DemoState title="Preenchido">
        <FormPasswordField
          control={control}
          name="filled"
          label="Senha do cofre"
          autoComplete="current-password"
        />
      </DemoState>
      <DemoState title="Com erro">
        <FormPasswordField
          control={control}
          name="invalid"
          label="Confirme a senha"
          autoComplete="current-password"
        />
      </DemoState>
      <DemoState title="Desabilitado">
        <FormPasswordField
          control={control}
          name="disabled"
          label="Senha bloqueada"
          autoComplete="current-password"
          disabled
        />
      </DemoState>
    </div>
  );
}
