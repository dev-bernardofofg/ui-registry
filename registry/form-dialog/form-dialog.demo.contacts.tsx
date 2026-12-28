import { FormComboboxField } from "@/components/form/form-combobox-field";
import { FormDateField } from "@/components/form/form-date-field";
import { FormDialog } from "@/components/form/form-dialog";
import { FormTextField } from "@/components/form/form-text-field";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDialogState } from "@/hooks/use-dialog-state";

import { saveContact } from "./form-dialog.demo.api";
import {
  CITY_OPTIONS,
  CONTACT_FIELDS,
  CONTACTS,
  EMPTY_CONTACT,
} from "./form-dialog.demo.constant";
import type {
  IContact,
  IContactDialogProps,
} from "./form-dialog.demo.interface";
import { contactFormSchema } from "./form-dialog.demo.schema";

export function ContactDialog({ onSave }: IContactDialogProps) {
  const dialog = useDialogState<IContact>();
  const contact = dialog.data;

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={() => dialog.openWith()}>
          Novo contato
        </Button>
        {CONTACTS.map((item) => (
          <Button
            key={item.id}
            type="button"
            variant="outline"
            onClick={() => dialog.openWith(item)}
          >
            Editar {item.name}
          </Button>
        ))}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="ghost">
              Editar pelo menu
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {CONTACTS.map((item) => (
              <DropdownMenuItem
                key={item.id}
                onSelect={() => dialog.openWith(item)}
              >
                {item.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <FormDialog
        dialog={dialog}
        title={contact ? `Editar ${contact.name}` : "Novo contato"}
        description="Nada sai do navegador."
        schema={contactFormSchema}
        defaultValues={contact || EMPTY_CONTACT}
        fields={CONTACT_FIELDS}
        onSubmit={async (values) => {
          await saveContact(values);
          onSave({ id: contact?.id || "contact-novo", ...values });
        }}
      >
        {(control) => (
          <>
            <FormTextField control={control} name="name" label="Nome" />
            <FormTextField
              control={control}
              name="email"
              label="E-mail"
              type="email"
              description="Com usado@example.com ou erro@example.com, a API recusa."
            />
            <FormComboboxField
              control={control}
              name="city"
              label="Cidade"
              options={CITY_OPTIONS}
              searchPlaceholder="Buscar cidade"
            />
            <FormDateField control={control} name="startDay" label="Início" />
          </>
        )}
      </FormDialog>
    </>
  );
}
