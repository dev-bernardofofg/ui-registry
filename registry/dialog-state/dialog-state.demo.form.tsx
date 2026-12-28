import { useState } from "react";

import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import type { IContactFormProps } from "./dialog-state.demo.interface";

export function ContactForm({
  contact,
  onSave,
  onSaveAndNew,
}: IContactFormProps) {
  const [name, setName] = useState(contact?.name || "");

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSave(name);
      }}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="dialog-state-name">Nome</Label>
        <Input
          id="dialog-state-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </div>
      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={() => onSaveAndNew(name)}
        >
          Salvar e criar outro
        </Button>
        <Button type="submit">Salvar</Button>
      </DialogFooter>
    </form>
  );
}
