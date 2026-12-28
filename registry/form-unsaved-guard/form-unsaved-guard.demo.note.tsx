import { useForm } from "react-hook-form";

import { FormTextField } from "@/components/form/form-text-field";
import { Button } from "@/components/ui/button";
import { useBeforeUnloadGuard } from "@/hooks/use-before-unload-guard";

import { NOTE_DEFAULTS } from "./form-unsaved-guard.demo.constant";

export function NoteForm() {
  const { control, handleSubmit, reset } = useForm({
    defaultValues: NOTE_DEFAULTS,
  });
  useBeforeUnloadGuard(control);

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => reset(values))}
      className="flex min-w-0 flex-col items-start gap-4"
    >
      <FormTextField control={control} name="note" label="Anotação" />
      <Button type="submit">Guardar</Button>
    </form>
  );
}
