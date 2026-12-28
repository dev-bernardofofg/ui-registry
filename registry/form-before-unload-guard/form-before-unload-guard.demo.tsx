import { useForm } from "react-hook-form";

import { FormTextField } from "@/components/form/form-text-field";
import { Button } from "@/components/ui/button";
import { DemoState } from "@/demos/demo-state";
import { useBeforeUnloadGuard } from "@/hooks/use-before-unload-guard";

import { NOTE_DEFAULTS } from "./form-before-unload-guard.demo.constant";

export function Demo() {
  const { control, handleSubmit, reset } = useForm({
    defaultValues: NOTE_DEFAULTS,
  });
  useBeforeUnloadGuard(control);

  return (
    <DemoState title="Edite e tente fechar ou recarregar a aba">
      <form
        noValidate
        onSubmit={handleSubmit((values) => reset(values))}
        className="flex min-w-0 flex-col items-start gap-4"
      >
        <FormTextField control={control} name="note" label="Anotação" />
        <Button type="submit">Guardar</Button>
      </form>
    </DemoState>
  );
}
