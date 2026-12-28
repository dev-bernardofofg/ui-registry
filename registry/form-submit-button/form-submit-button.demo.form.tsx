import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { FormSubmitButton } from "@/components/form/form-submit-button";
import { FormTextField } from "@/components/form/form-text-field";
import { fakeRequest } from "@/demos/demo-api.util";
import { DemoOutput } from "@/demos/demo-output";

import {
  NAME_FORM_DEFAULTS,
  SAVE_DELAY_MS,
} from "./form-submit-button.demo.constant";
import { nameFormSchema } from "./form-submit-button.demo.schema";

export function AwaitedForm() {
  const [sentCount, setSentCount] = useState(0);
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(nameFormSchema),
    defaultValues: NAME_FORM_DEFAULTS,
  });

  const save = handleSubmit(async (values) => {
    setSentCount((count) => count + 1);
    await fakeRequest({ data: values, delayMs: SAVE_DELAY_MS });
  });

  return (
    <form noValidate onSubmit={save} className="flex min-w-0 flex-col gap-4">
      <FormTextField control={control} name="name" label="Nome" />
      <FormSubmitButton control={control} pendingLabel="Salvando...">
        Salvar
      </FormSubmitButton>
      <DemoOutput label="Envios" value={sentCount} />
    </form>
  );
}
