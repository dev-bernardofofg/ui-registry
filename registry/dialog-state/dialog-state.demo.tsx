import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";
import { useDialogState } from "@/hooks/use-dialog-state";

import { DEMO_CONTACTS } from "./dialog-state.demo.constant";
import { ContactForm } from "./dialog-state.demo.form";
import type { IDemoContact } from "./dialog-state.demo.interface";

export function Demo() {
  const [savedNames, setSavedNames] = useState<string[]>([]);
  const dialog = useDialogState<IDemoContact>();
  const title = dialog.data ? `Editar ${dialog.data.name}` : "Novo contato";

  const save = (name: string) => setSavedNames((names) => [...names, name]);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Um dialog para criar e editar">
        <Button type="button" onClick={() => dialog.openWith()}>
          Novo contato
        </Button>
        <ul className="flex flex-col gap-2">
          {DEMO_CONTACTS.map((contact) => (
            <li
              key={contact.id}
              className="flex flex-wrap items-center justify-between gap-2"
            >
              <span className="text-sm">{contact.name}</span>
              <span className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label={`Editar ${contact.name}`}
                  onClick={() => dialog.openWith(contact)}
                >
                  Editar
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`Ações de ${contact.name}`}
                    >
                      Ações
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onSelect={() => dialog.openWith(contact)}>
                      Editar pelo menu
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </span>
            </li>
          ))}
        </ul>
      </DemoState>
      <DemoState title="Nomes enviados">
        <DemoOutput value={savedNames} />
      </DemoState>
      <Dialog open={dialog.open} onOpenChange={dialog.onOpenChange}>
        <DialogContent onCloseAutoFocus={dialog.onCloseAutoFocus}>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>Nada sai do navegador.</DialogDescription>
          </DialogHeader>
          <ContactForm
            key={dialog.contentKey}
            contact={dialog.data}
            onSave={(name) => {
              save(name);
              dialog.close();
            }}
            onSaveAndNew={(name) => {
              save(name);
              dialog.openWith();
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
