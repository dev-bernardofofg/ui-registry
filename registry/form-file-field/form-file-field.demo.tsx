import { useForm } from "react-hook-form";

import { FormFileField } from "@/components/form/form-file-field";
import { DemoState } from "@/demos/demo-state";
import { DemoValues } from "@/demos/demo-values";

import {
  CURRENT_IMAGE_URL,
  FILE_FIELD_DEFAULTS,
  FILE_FIELD_ERRORS,
} from "./form-file-field.demo.constant";
import { FileForm } from "./form-file-field.demo.form";

export function Demo() {
  const { control } = useForm({
    defaultValues: FILE_FIELD_DEFAULTS,
    errors: FILE_FIELD_ERRORS,
    shouldFocusError: false,
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Interativo: envie vazio para ver o erro. Nada sai do navegador.">
        <FileForm />
      </DemoState>
      <DemoState title="Com imagem que já está no servidor">
        <FormFileField
          control={control}
          name="avatar"
          label="Foto do perfil"
          accept="image/*"
          currentUrl={CURRENT_IMAGE_URL}
        />
        <DemoValues control={control} label="Valores dos estados" />
      </DemoState>
      <DemoState title="Com erro">
        <FormFileField control={control} name="invalid" label="Documento" />
      </DemoState>
      <DemoState title="Com erro em um dos arquivos">
        <FormFileField control={control} name="partial" label="Atas" multiple />
      </DemoState>
      <DemoState title="Desabilitado">
        <FormFileField
          control={control}
          name="disabled"
          label="Contrato assinado"
          disabled
        />
      </DemoState>
    </div>
  );
}
