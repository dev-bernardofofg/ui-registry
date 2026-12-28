import { zodResolver } from "@hookform/resolvers/zod";
import {
  QueryClient,
  QueryClientProvider,
  useMutation,
} from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { FormSubmitButton } from "@/components/form/form-submit-button";
import { FormTextField } from "@/components/form/form-text-field";
import { fakeRequest } from "@/demos/demo-api.util";
import { DemoOutput } from "@/demos/demo-output";

import {
  NAME_FORM_FILLED,
  SAVE_DELAY_MS,
} from "./form-submit-button.demo.constant";
import type { NameForm } from "./form-submit-button.demo.interface";
import { nameFormSchema } from "./form-submit-button.demo.schema";

function ProductForm() {
  const [sentCount, setSentCount] = useState(0);
  const save = useMutation({
    mutationFn: (values: NameForm) => {
      setSentCount((count) => count + 1);
      return fakeRequest({ data: values, delayMs: SAVE_DELAY_MS });
    },
  });
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(nameFormSchema),
    defaultValues: NAME_FORM_FILLED,
  });

  return (
    <form
      noValidate
      // mutate() não espera: para o React Hook Form, o envio acaba na hora.
      onSubmit={handleSubmit((values) => save.mutate(values))}
      className="flex min-w-0 flex-col gap-4"
    >
      <FormTextField control={control} name="name" label="Produto" />
      <FormSubmitButton control={control} isPending={save.isPending}>
        Cadastrar
      </FormSubmitButton>
      <DemoOutput label="Envios da mutation" value={sentCount} />
    </form>
  );
}

export function MutationForm() {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <ProductForm />
    </QueryClientProvider>
  );
}
