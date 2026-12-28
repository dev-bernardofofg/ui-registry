import { useState } from "react";

import { FormDialog } from "@/components/form/form-dialog";
import { FormTextField } from "@/components/form/form-text-field";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { fakeRequest } from "@/demos/demo-api.util";
import { DemoOutput } from "@/demos/demo-output";
import { useDialogState } from "@/hooks/use-dialog-state";

import { loadContact } from "./form-dialog.demo.api";
import {
  CONTACTS,
  GONE_CONTACT,
  LOADING_TITLE_ID,
  NAME_FIELDS,
} from "./form-dialog.demo.constant";
import type { IContact } from "./form-dialog.demo.interface";
import { nameFormSchema } from "./form-dialog.demo.schema";

export function LoadingDialog() {
  const [contacts, setContacts] = useState([...CONTACTS, GONE_CONTACT]);
  const [names, setNames] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const dialog = useDialogState<IContact>();

  const load = async (id: string) => {
    try {
      return await loadContact(id);
    } catch (error) {
      setMessage("O contato não existe mais.");
      dialog.returnFocusTo(LOADING_TITLE_ID);
      setContacts((current) => current.filter((entry) => entry.id !== id));
      throw error;
    }
  };

  return (
    <>
      <p id={LOADING_TITLE_ID} tabIndex={-1} className="text-sm outline-none">
        Contatos
      </p>
      <Field>
        <FieldLabel htmlFor="form-dialog-search">Buscar contato</FieldLabel>
        <Input id="form-dialog-search" />
      </Field>
      <div className="flex flex-wrap gap-2">
        {contacts.map(({ id, name }) => (
          <Button
            key={id}
            type="button"
            variant="outline"
            onClick={() => dialog.openLoading(load(id))}
          >
            Buscar {name}
          </Button>
        ))}
      </div>
      <p role="status" className="text-sm">
        {message}
      </p>
      <DemoOutput label="Nomes salvos" value={names} />
      <FormDialog
        dialog={dialog}
        title="Editar contato"
        schema={nameFormSchema}
        defaultValues={{ name: dialog.data?.name }}
        fields={NAME_FIELDS}
        onSubmit={async ({ name }) => {
          await fakeRequest({ data: null });
          setNames((current) => [...current, name]);
        }}
      >
        {(control) => (
          <FormTextField control={control} name="name" label="Nome" />
        )}
      </FormDialog>
    </>
  );
}
