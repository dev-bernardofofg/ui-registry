import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { FormPasswordField } from "@/components/form/form-password-field";
import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";
import { DemoValues } from "@/demos/demo-values";

import {
  PASSWORD_FORM_DEFAULTS,
  PASSWORD_RULES,
} from "./form-password-field.demo.constant";
import { passwordFormSchema } from "./form-password-field.demo.schema";

export function PasswordForm() {
  const [sentCount, setSentCount] = useState(0);
  const { control, handleSubmit, reset, setValue } = useForm({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: PASSWORD_FORM_DEFAULTS,
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit(() => setSentCount((count) => count + 1))}
      className="flex min-w-0 flex-col gap-4"
    >
      <FormPasswordField
        control={control}
        name="account.current"
        label="Senha atual"
        autoComplete="current-password"
      />
      <FormPasswordField
        control={control}
        name="account.next"
        label="Senha nova"
        autoComplete="new-password"
        rules={PASSWORD_RULES}
      />
      <div className="flex flex-wrap gap-2">
        <Button type="submit">Enviar</Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => setValue("account.next", "Exemplo123")}
        >
          Preencher
        </Button>
        <Button type="button" variant="outline" onClick={() => reset()}>
          Limpar
        </Button>
      </div>
      <DemoValues control={control} />
      <DemoOutput label="Envios" value={sentCount} />
    </form>
  );
}
