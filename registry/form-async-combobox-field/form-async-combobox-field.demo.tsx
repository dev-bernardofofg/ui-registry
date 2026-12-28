import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { FormAsyncComboboxField } from "@/components/form/form-async-combobox-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { DemoState } from "@/demos/demo-state";

import {
  createChangingSearch,
  createFailingSearch,
  searchCustomers,
} from "./form-async-combobox-field.demo.api";
import {
  ASYNC_FIELD_DEFAULTS,
  ASYNC_FIELD_ERRORS,
  FIRST_CUSTOMER,
  RENAMED_CUSTOMER,
  SELECTED_CUSTOMER,
} from "./form-async-combobox-field.demo.constant";
import { AsyncComboboxForm } from "./form-async-combobox-field.demo.form";

export function Demo() {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false } } }),
  );
  const [searchWithFailure] = useState(createFailingSearch);
  const [changingSearch] = useState(createChangingSearch);
  const [isRenamed, setIsRenamed] = useState(false);
  const { control, setValue } = useForm({
    defaultValues: ASYNC_FIELD_DEFAULTS,
    errors: ASYNC_FIELD_ERRORS,
    shouldFocusError: false,
  });

  return (
    <QueryClientProvider client={queryClient}>
      <div className="grid gap-4 sm:grid-cols-2">
        <DemoState title="Interativo: envie vazio para ver o erro. Nada sai do navegador.">
          <AsyncComboboxForm />
        </DemoState>
        <DemoState title="Em edição: o escolhido não está na primeira página">
          <FormAsyncComboboxField
            control={control}
            name="edit"
            label="Titular"
            queryKey={["demo-customers"]}
            queryFn={searchCustomers}
            selectedOption={SELECTED_CUSTOMER}
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => setValue("edit", SELECTED_CUSTOMER.value)}
          >
            Voltar ao salvo
          </Button>
        </DemoState>
        <DemoState title="A primeira busca falha">
          <FormAsyncComboboxField
            control={control}
            name="failing"
            label="Fornecedor"
            queryKey={["demo-failing"]}
            queryFn={searchWithFailure}
          />
        </DemoState>
        <DemoState title="O cadastro muda depois de carregado">
          <FormAsyncComboboxField
            control={control}
            name="changing"
            label="Indicado por"
            queryKey={["demo-changing"]}
            queryFn={changingSearch}
            selectedOption={isRenamed ? RENAMED_CUSTOMER : FIRST_CUSTOMER}
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsRenamed(!isRenamed)}
          >
            {isRenamed ? "Voltar o nome" : "Renomear"}
          </Button>
        </DemoState>
        <DemoState title="Com erro">
          <FormAsyncComboboxField
            control={control}
            name="invalid"
            label="Responsável"
            queryKey={["demo-customers"]}
            queryFn={searchCustomers}
          />
        </DemoState>
        <DemoState title="Desabilitado">
          <FormAsyncComboboxField
            control={control}
            name="disabled"
            label="Gerente"
            queryKey={["demo-customers"]}
            queryFn={searchCustomers}
            selectedOption={SELECTED_CUSTOMER}
            disabled
          />
        </DemoState>
        <DemoState title="Dentro de um Dialog">
          <Dialog>
            <DialogTrigger asChild>
              <Button type="button" variant="outline">
                Abrir dialog
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Repassar</DialogTitle>
                <DialogDescription>Escolha quem recebe.</DialogDescription>
              </DialogHeader>
              <FormAsyncComboboxField
                control={control}
                name="dialog"
                label="Quem recebe"
                queryKey={["demo-customers"]}
                queryFn={searchCustomers}
              />
            </DialogContent>
          </Dialog>
        </DemoState>
      </div>
    </QueryClientProvider>
  );
}
