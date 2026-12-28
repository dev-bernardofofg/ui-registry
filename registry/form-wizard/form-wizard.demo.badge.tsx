import { useState } from "react";

import { FormTextField } from "@/components/form/form-text-field";
import { FormWizard } from "@/components/form/form-wizard";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { DemoOutput } from "@/demos/demo-output";

import { EMPTY_BADGE } from "./form-wizard.demo.constant";
import type { BadgeStep } from "./form-wizard.demo.interface";
import { badgeFormSchema } from "./form-wizard.demo.schema";

const BADGE_STEPS: BadgeStep[] = [
  {
    title: "Pessoa",
    fields: ["name"],
    content: (control) => (
      <FormTextField control={control} name="name" label="Nome no crachá" />
    ),
  },
  {
    title: "Trabalho",
    fields: ["role"],
    content: (control) => (
      <FormTextField control={control} name="role" label="Função" />
    ),
  },
  {
    title: "Final",
    fields: ["code"],
    content: (control) => (
      <FormTextField control={control} name="code" label="Código" />
    ),
  },
];

export function BadgeForm() {
  const [isOpen, setIsOpen] = useState(false);
  const [badges, setBadges] = useState<string[]>([]);
  const [outerCount, setOuterCount] = useState(0);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setOuterCount((count) => count + 1);
      }}
      className="flex min-w-0 flex-col items-start gap-4"
    >
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button type="button">Novo crachá</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Novo crachá</DialogTitle>
            <DialogDescription>Nada sai do navegador.</DialogDescription>
          </DialogHeader>
          <FormWizard
            schema={badgeFormSchema}
            defaultValues={EMPTY_BADGE}
            steps={BADGE_STEPS}
            submitLabel="Criar crachá"
            onSubmit={({ name }) => {
              setBadges((current) => [...current, name]);
              setIsOpen(false);
            }}
          />
        </DialogContent>
      </Dialog>
      <DemoOutput label="Crachás" value={badges} />
      <DemoOutput label="Envios do de fora" value={outerCount} />
    </form>
  );
}
