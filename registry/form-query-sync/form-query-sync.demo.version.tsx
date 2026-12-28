import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { FormArrayField } from "@/components/form/form-array-field";
import { FormSubmitButton } from "@/components/form/form-submit-button";
import { FormTextField } from "@/components/form/form-text-field";
import { Button } from "@/components/ui/button";
import { fakeRequest } from "@/demos/demo-api.util";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";
import { DemoValues } from "@/demos/demo-values";
import { useFormQuerySync } from "@/hooks/use-form-query-sync";

import {
  EMPTY_CONTACT,
  EMPTY_CUSTOMER,
  FIRST_VERSION,
  SECOND_VERSION,
} from "./form-query-sync.demo.constant";
import type { CustomerForm } from "./form-query-sync.demo.interface";
import { customerFormSchema } from "./form-query-sync.demo.schema";

export function VersionForm() {
  // No projeto, é o data do useQuery.
  const [serverCustomer, setServerCustomer] = useState<CustomerForm>();
  const [sendCount, setSendCount] = useState(0);
  const form = useForm({
    resolver: zodResolver(customerFormSchema),
    defaultValues: EMPTY_CUSTOMER,
  });
  const { control, handleSubmit, reset, formState } = form;
  useFormQuerySync(form, serverCustomer);

  const save = async (values: CustomerForm) => {
    setSendCount((count) => count + 1);
    const saved = await fakeRequest({ data: values });
    reset(saved);
    setServerCustomer(saved);
  };

  return (
    <DemoState title="Interativo: edite e simule a atualização. Nada sai do navegador.">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => setServerCustomer(FIRST_VERSION)}
        >
          Chegou a versão 1
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => setServerCustomer(SECOND_VERSION)}
        >
          Chegou a versão 2
        </Button>
      </div>
      <form
        noValidate
        onSubmit={handleSubmit(save)}
        className="flex max-w-lg min-w-0 flex-col gap-4"
      >
        <FormTextField control={control} name="name" label="Nome" />
        <FormTextField control={control} name="phone" label="Telefone" />
        <FormTextField control={control} name="address.city" label="Cidade" />
        <FormTextField
          control={control}
          name="address.district"
          label="Bairro"
        />
        <FormArrayField
          control={control}
          name="contacts"
          label="Contatos"
          itemLabel="contato"
          emptyItem={EMPTY_CONTACT}
        >
          {({ index }) => (
            <FormTextField
              control={control}
              name={`contacts.${index}.name`}
              label="Nome do contato"
            />
          )}
        </FormArrayField>
        <FormSubmitButton control={control} className="self-start">
          Salvar
        </FormSubmitButton>
      </form>
      <DemoValues control={control} />
      <DemoOutput label="Alterado" value={formState.isDirty} />
      <DemoOutput label="Envios" value={sendCount} />
    </DemoState>
  );
}
