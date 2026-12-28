import { RouterProvider } from "@tanstack/react-router";
import { useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog/confirm-dialog";
import { DemoState } from "@/demos/demo-state";

import { NoteForm } from "./form-unsaved-guard.demo.note";
import { createDemoRouter } from "./form-unsaved-guard.demo.router";

export function Demo() {
  const [router] = useState(createDemoRouter);

  return (
    <div className="grid items-start gap-4 sm:grid-cols-2">
      <DemoState title="Com TanStack Router: edite e tente sair">
        <RouterProvider router={router} />
      </DemoState>
      <DemoState title="Sem router: só ao fechar ou recarregar a aba">
        <NoteForm />
      </DemoState>
      <ConfirmDialog />
    </div>
  );
}
