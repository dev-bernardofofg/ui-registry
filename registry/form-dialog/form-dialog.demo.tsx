import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { ConfirmDialog } from "@/components/confirm-dialog/confirm-dialog";
import { FormTextField } from "@/components/form/form-text-field";
import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";

import { CodeDialog } from "./form-dialog.demo.code";
import { ContactDialog } from "./form-dialog.demo.contacts";
import type { IContact } from "./form-dialog.demo.interface";
import { LoadingDialog } from "./form-dialog.demo.loading";
import { QueueDialog } from "./form-dialog.demo.queue";
import { orderFormSchema } from "./form-dialog.demo.schema";

export function Demo() {
  const [saved, setSaved] = useState<IContact[]>([]);
  const [nestedCount, setNestedCount] = useState(0);
  const [orderCount, setOrderCount] = useState(0);
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(orderFormSchema),
    defaultValues: { title: "Pedido de teste" },
  });

  return (
    <div className="grid items-start gap-4 sm:grid-cols-2">
      <DemoState title="Criar e editar no mesmo dialog">
        <ContactDialog
          onSave={(contact) => setSaved((current) => [...current, contact])}
        />
        <DemoOutput label="Contatos salvos" value={saved} />
      </DemoState>
      <DemoState title="Dentro de outro formulário">
        <form
          noValidate
          onSubmit={handleSubmit(() => setOrderCount((count) => count + 1))}
          className="flex min-w-0 flex-col items-start gap-4"
        >
          <FormTextField control={control} name="title" label="Título" />
          <ContactDialog onSave={() => setNestedCount((count) => count + 1)} />
          <Button type="submit" variant="secondary">
            Enviar o de fora
          </Button>
        </form>
        <DemoOutput label="Contatos salvos no de dentro" value={nestedCount} />
        <DemoOutput label="Envios do de fora" value={orderCount} />
      </DemoState>
      <DemoState title="Schema com campo que a tela não mostra">
        <CodeDialog />
      </DemoState>
      <DemoState title="Salvar e abrir o próximo">
        <QueueDialog />
      </DemoState>
      <DemoState title="Buscar o registro ao abrir">
        <LoadingDialog />
      </DemoState>
      <ConfirmDialog />
    </div>
  );
}
