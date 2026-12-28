import { type FormEvent, useState } from "react";

import { ResponsiveDialog } from "@/components/responsive-dialog/responsive-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";

import { LONG_ITEMS } from "./responsive-dialog.demo.constant";

export function Demo() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [sentName, setSentName] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSentName(String(new FormData(event.currentTarget).get("name")));
    setIsFormOpen(false);
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Com formulário: digite e mude a largura da tela">
        <Button type="button" onClick={() => setIsFormOpen(true)}>
          Novo endereço
        </Button>
        <DemoOutput label="Enviado" value={sentName} />
        <ResponsiveDialog
          open={isFormOpen}
          onOpenChange={setIsFormOpen}
          title="Novo endereço"
          description="Nada sai do navegador."
        >
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="responsive-dialog-name">Apelido</Label>
              <Input id="responsive-dialog-name" name="name" />
            </div>
            <Button type="submit">Salvar</Button>
          </form>
        </ResponsiveDialog>
      </DemoState>
      <DemoState title="Conteúdo longo, sem descrição">
        <Button
          type="button"
          variant="outline"
          onClick={() => setIsTermsOpen(true)}
        >
          Ver termos
        </Button>
        <ResponsiveDialog
          open={isTermsOpen}
          onOpenChange={setIsTermsOpen}
          title="Termos de exemplo"
        >
          <ul className="flex flex-col gap-2 text-sm">
            {LONG_ITEMS.map(({ id, text }) => (
              <li key={id}>{text}</li>
            ))}
          </ul>
          <Button
            type="button"
            className="mt-4"
            onClick={() => setIsTermsOpen(false)}
          >
            Entendi
          </Button>
        </ResponsiveDialog>
      </DemoState>
    </div>
  );
}
