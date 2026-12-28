import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { FormFileField } from "@/components/form/form-file-field";
import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";
import { DemoValues } from "@/demos/demo-values";

import { FILE_FORM_DEFAULTS } from "./form-file-field.demo.constant";
import { fileFormSchema } from "./form-file-field.demo.schema";

export function FileForm() {
  const [sent, setSent] = useState<unknown>(null);
  const { control, handleSubmit, reset, setValue } = useForm({
    resolver: zodResolver(fileFormSchema),
    defaultValues: FILE_FORM_DEFAULTS,
  });

  const fill = () => {
    const file = new File(["exemplo"], "exemplo.pdf", {
      type: "application/pdf",
    });
    setValue("receipt", [file]);
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => setSent(values))}
      className="flex min-w-0 flex-col gap-4"
    >
      <FormFileField
        control={control}
        name="receipt"
        label="Comprovante"
        description="PDF ou PNG, até 1 MB."
        accept="application/pdf,image/png"
      />
      <FormFileField
        control={control}
        name="photos"
        label="Fotos"
        description="Até três, de 1 MB cada."
        accept="image/*"
        multiple
      />
      <div className="flex flex-wrap gap-2">
        <Button type="submit">Enviar</Button>
        <Button type="button" variant="outline" onClick={fill}>
          Preencher
        </Button>
        <Button type="button" variant="outline" onClick={() => reset()}>
          Limpar
        </Button>
      </div>
      <DemoValues control={control} />
      {sent !== null && <DemoOutput label="Enviado" value={sent} />}
    </form>
  );
}
