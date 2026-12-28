import { FormDialog } from "@/components/form/form-dialog";
import { FormTextField } from "@/components/form/form-text-field";
import { Button } from "@/components/ui/button";
import { useDialogState } from "@/hooks/use-dialog-state";

import { NAME_FIELDS } from "./form-dialog.demo.constant";
import { codeFormSchema } from "./form-dialog.demo.schema";

const CODE_DEFAULTS = { name: "", code: "" };

export function CodeDialog() {
  const dialog = useDialogState();

  return (
    <>
      <Button type="button" variant="outline" onClick={() => dialog.openWith()}>
        Cadastro rápido
      </Button>
      <FormDialog
        dialog={dialog}
        title="Cadastro rápido"
        schema={codeFormSchema}
        defaultValues={CODE_DEFAULTS}
        fields={NAME_FIELDS}
        onSubmit={() => {}}
      >
        {(control) => (
          <FormTextField control={control} name="name" label="Nome" />
        )}
      </FormDialog>
    </>
  );
}
