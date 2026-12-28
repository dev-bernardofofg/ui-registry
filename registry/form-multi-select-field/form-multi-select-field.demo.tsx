import { useState } from "react";
import { useForm } from "react-hook-form";

import { FormMultiSelectField } from "@/components/form/form-multi-select-field";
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
  MULTI_SELECT_FIELD_DEFAULTS,
  MULTI_SELECT_FIELD_ERRORS,
  SCIENCE_OPTIONS,
  TOPIC_OPTIONS,
} from "./form-multi-select-field.demo.constant";
import { MultiSelectForm } from "./form-multi-select-field.demo.form";

export function Demo() {
  const [isScienceOnly, setIsScienceOnly] = useState(false);
  const { control } = useForm({
    defaultValues: MULTI_SELECT_FIELD_DEFAULTS,
    errors: MULTI_SELECT_FIELD_ERRORS,
    shouldFocusError: false,
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Interativo: envie vazio para ver o erro. Nada sai do navegador.">
        <MultiSelectForm />
      </DemoState>
      <DemoState title="Vazio">
        <FormMultiSelectField
          control={control}
          name="empty"
          label="Interesses"
          placeholder="Selecione os interesses"
          options={TOPIC_OPTIONS}
        />
      </DemoState>
      <DemoState title="Preenchido">
        <FormMultiSelectField
          control={control}
          name="filled"
          label="Cursos"
          options={TOPIC_OPTIONS}
        />
      </DemoState>
      <DemoState title="Com erro">
        <FormMultiSelectField
          control={control}
          name="invalid"
          label="Áreas"
          options={TOPIC_OPTIONS}
        />
      </DemoState>
      <DemoState title="Desabilitado">
        <FormMultiSelectField
          control={control}
          name="disabled"
          label="Formação"
          options={TOPIC_OPTIONS}
          disabled
        />
      </DemoState>
      <DemoState title="Com opção travada já escolhida">
        <FormMultiSelectField
          control={control}
          name="locked"
          label="Trilhas"
          options={TOPIC_OPTIONS}
        />
      </DemoState>
      <DemoState title="A lista muda, e o escolhido mantém o rótulo">
        <FormMultiSelectField
          control={control}
          name="changing"
          label="Oficinas"
          options={isScienceOnly ? SCIENCE_OPTIONS : TOPIC_OPTIONS}
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => setIsScienceOnly(!isScienceOnly)}
        >
          {isScienceOnly ? "Todas" : "Só ciências"}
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
              <DialogTitle>Filtrar</DialogTitle>
              <DialogDescription>Escolha os assuntos.</DialogDescription>
            </DialogHeader>
            <FormMultiSelectField
              control={control}
              name="dialog"
              label="Assuntos do filtro"
              options={TOPIC_OPTIONS}
            />
          </DialogContent>
        </Dialog>
      </DemoState>
    </div>
  );
}
