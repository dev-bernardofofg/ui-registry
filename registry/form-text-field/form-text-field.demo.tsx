import { useForm } from "react-hook-form";

import { FormTextField } from "@/components/form/form-text-field";
import { maskCpf, maskDocument, maskPhone } from "@/lib/format-br";
import { DemoState } from "@/demos/demo-state";

import {
  TEXT_FIELD_DEFAULTS,
  TEXT_FIELD_ERRORS,
} from "./form-text-field.demo.constant";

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
      <DemoState title="Com máscara: CPF ou CNPJ, que pode ter letras">
        <FormTextField
          control={control}
          name="document"
          label="CPF ou CNPJ"
          mask={maskDocument}
          autoCapitalize="characters"
          spellCheck={false}
        />
      </DemoState>
      <DemoState title="Com máscara: CPF que veio da API sem pontuação">
        <FormTextField
          control={control}
          name="cpf"
          label="CPF"
          inputMode="numeric"
          mask={maskCpf}
        />
      </DemoState>
      <DemoState title="Com máscara: telefone">
        <FormTextField
          control={control}
          name="phone"
          label="Telefone"
          type="tel"
          mask={maskPhone}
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
