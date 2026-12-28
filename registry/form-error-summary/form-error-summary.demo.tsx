import { DemoState } from "@/demos/demo-state";

import { EventForm } from "./form-error-summary.demo.form";

export function Demo() {
  return (
    <div className="max-w-lg">
      <DemoState title="Interativo: envie para ver o resumo. Nada sai do navegador.">
        <EventForm />
      </DemoState>
    </div>
  );
}
