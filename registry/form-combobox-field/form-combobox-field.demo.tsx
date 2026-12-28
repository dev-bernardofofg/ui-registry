import { useState } from "react";
import { useForm } from "react-hook-form";

import { FormComboboxField } from "@/components/form/form-combobox-field";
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
  CITY_OPTIONS,
  COMBOBOX_FIELD_DEFAULTS,
  COMBOBOX_FIELD_ERRORS,
  SOUTH_OPTIONS,
} from "./form-combobox-field.demo.constant";
import { ComboboxForm } from "./form-combobox-field.demo.form";

export function Demo() {
  const [isSouthOnly, setIsSouthOnly] = useState(false);
  const { control } = useForm({
    defaultValues: COMBOBOX_FIELD_DEFAULTS,
    errors: COMBOBOX_FIELD_ERRORS,
    shouldFocusError: false,
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Interativo: envie vazio para ver o erro. Nada sai do navegador.">
        <ComboboxForm />
      </DemoState>
      <DemoState title="Vazio, com descrição">
        <FormComboboxField
          control={control}
          name="empty"
          label="Cidade de nascimento"
          description="Busque sem se preocupar com acento."
          options={CITY_OPTIONS}
        />
      </DemoState>
      <DemoState title="Preenchido">
        <FormComboboxField
          control={control}
          name="filled"
          label="Cidade da loja"
          options={CITY_OPTIONS}
        />
      </DemoState>
      <DemoState title="Com erro">
        <FormComboboxField
          control={control}
          name="invalid"
          label="Cidade da entrega"
          options={CITY_OPTIONS}
        />
      </DemoState>
      <DemoState title="Desabilitado">
        <FormComboboxField
          control={control}
          name="disabled"
          label="Cidade do contrato"
          options={CITY_OPTIONS}
          disabled
        />
      </DemoState>
      <DemoState title="A lista muda, e o escolhido mantém o rótulo">
        <FormComboboxField
          control={control}
          name="changing"
          label="Cidade da filial"
          options={isSouthOnly ? SOUTH_OPTIONS : CITY_OPTIONS}
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => setIsSouthOnly(!isSouthOnly)}
        >
          {isSouthOnly ? "Todas as cidades" : "Só a região Sul"}
        </Button>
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
              <DialogTitle>Transferir</DialogTitle>
              <DialogDescription>Escolha a cidade.</DialogDescription>
            </DialogHeader>
            <FormComboboxField
              control={control}
              name="dialog"
              label="Nova cidade"
              options={CITY_OPTIONS}
            />
          </DialogContent>
        </Dialog>
      </DemoState>
    </div>
  );
}
