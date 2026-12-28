import { useForm } from "react-hook-form";

import { FormDateField } from "@/components/form/form-date-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { DemoState } from "@/demos/demo-state";

import {
  DATE_FIELD_DEFAULTS,
  DATE_FIELD_ERRORS,
} from "./form-date-field.demo.constant";
import { DateForm } from "./form-date-field.demo.form";

export function Demo() {
  const { control } = useForm({
    defaultValues: DATE_FIELD_DEFAULTS,
    errors: DATE_FIELD_ERRORS,
    // Com `errors`, o React Hook Form foca o campo ao montar: a página abriria rolada até aqui.
    shouldFocusError: false,
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Interativo: digite 31/02/2026 para ver o erro. Nada sai do navegador.">
        <DateForm />
      </DemoState>
      <DemoState title="Vazio">
        <FormDateField control={control} name="empty" label="Admissão" />
      </DemoState>
      <DemoState title="Preenchido">
        <FormDateField control={control} name="filled" label="Emissão" />
      </DemoState>
      <DemoState title="Com erro">
        <FormDateField control={control} name="invalid" label="Consulta" />
      </DemoState>
      <DemoState title="Desabilitado">
        <FormDateField
          control={control}
          name="disabled"
          label="Cadastro"
          disabled
        />
      </DemoState>
      <DemoState title="Dentro de um Dialog">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">Remarcar</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogTitle>Remarcar</DialogTitle>
            <DialogDescription>Escolha o novo dia.</DialogDescription>
            <FormDateField control={control} name="dialog" label="Novo dia" />
          </DialogContent>
        </Dialog>
      </DemoState>
    </div>
  );
}
