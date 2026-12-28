import { useState } from "react";

import { FormDialog } from "@/components/form/form-dialog";
import { FormTextField } from "@/components/form/form-text-field";
import { Button } from "@/components/ui/button";
import { fakeRequest } from "@/demos/demo-api.util";
import { DemoOutput } from "@/demos/demo-output";
import { useDialogState } from "@/hooks/use-dialog-state";

import { CONTACTS, NAME_FIELDS } from "./form-dialog.demo.constant";
import { nameFormSchema } from "./form-dialog.demo.schema";

export function QueueDialog() {
  const [names, setNames] = useState<string[]>([]);
  const dialog = useDialogState<number>();
  const position = dialog.data || 0;
  const contact = CONTACTS[position];

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => dialog.openWith(0)}
      >
        Conferir todos
      </Button>
      <DemoOutput label="Conferidos" value={names} />
      <FormDialog
        dialog={dialog}
        title={`Contato ${position + 1} de ${CONTACTS.length}`}
        schema={nameFormSchema}
        defaultValues={{ name: contact?.name }}
        fields={NAME_FIELDS}
        onSubmit={async ({ name }) => {
          await fakeRequest({ data: null });
          setNames((current) => [...current, name]);
          if (position + 1 < CONTACTS.length) dialog.openWith(position + 1);
        }}
      >
        {(control) => (
          <FormTextField control={control} name="name" label="Nome" />
        )}
      </FormDialog>
    </>
  );
}
