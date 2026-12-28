import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";

import { FormSubmitButton } from "@/components/form/form-submit-button";
import { FormTextField } from "@/components/form/form-text-field";
import { Button } from "@/components/ui/button";
import { fakeRequest } from "@/demos/demo-api.util";
import { DemoOutput } from "@/demos/demo-output";
import { useFormQuerySync } from "@/hooks/use-form-query-sync";

import {
  EMPTY_ACCOUNT,
  FIRST_ACCOUNT,
  QUERY_DELAY_MS,
  QUERY_ERROR,
  QUERY_KEY,
} from "./form-query-sync.demo.constant";
import type { IAccountForm } from "./form-query-sync.demo.interface";

export function AccountForm() {
  const queryClient = useQueryClient();
  const savedRef = useRef(FIRST_ACCOUNT);
  const isOfflineRef = useRef(false);
  const [sent, setSent] = useState<IAccountForm[]>([]);
  // No projeto, não existe: aqui guarda o que a API tem.
  const { data, fetchStatus } = useQuery({
    queryKey: QUERY_KEY,
    retry: false,
    queryFn: () => {
      // Decide na saída da chamada: derrubar depois não afeta a que já está no ar.
      let error: Error | undefined;
      if (isOfflineRef.current) error = QUERY_ERROR;
      return fakeRequest({
        data: savedRef.current,
        delayMs: QUERY_DELAY_MS,
        error,
      });
    },
  });
  const form = useForm({ defaultValues: EMPTY_ACCOUNT });
  const { control, handleSubmit, reset } = form;
  useFormQuerySync(form, data);

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: QUERY_KEY });
  };
  const save = async (values: IAccountForm) => {
    setSent((current) => [...current, values]);
    await fakeRequest({ data: null, delayMs: QUERY_DELAY_MS * 2 });
    savedRef.current = values;
    reset(values);
    refresh();
  };

  return (
    <form
      noValidate
      onSubmit={(event) => handleSubmit(save)(event)}
      className="flex min-w-0 flex-col gap-4"
    >
      <FormTextField control={control} name="name" label="Titular" />
      <FormTextField control={control} name="phone" label="Ramal" />
      <div className="flex flex-wrap gap-2">
        <FormSubmitButton control={control}>Salvar conta</FormSubmitButton>
        <Button type="button" variant="outline" onClick={refresh}>
          Consultar de novo
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            savedRef.current = { ...savedRef.current, phone: "9" };
          }}
        >
          Alguém mudou o ramal
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            isOfflineRef.current = true;
          }}
        >
          Derrubar a consulta
        </Button>
      </div>
      <DemoOutput label="Consulta" value={fetchStatus} />
      <DemoOutput label="Enviados" value={sent} />
    </form>
  );
}
