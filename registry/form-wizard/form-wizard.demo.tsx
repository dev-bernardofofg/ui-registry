import { useState } from "react";

import { FormWizard } from "@/components/form/form-wizard";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";

import { saveEvent } from "./form-wizard.demo.api";
import { BadgeForm } from "./form-wizard.demo.badge";
import { EVENT_DEFAULTS } from "./form-wizard.demo.constant";
import type { EventForm } from "./form-wizard.demo.interface";
import { eventFormSchema } from "./form-wizard.demo.schema";
import { EVENT_STEPS } from "./form-wizard.demo.steps";

export function Demo() {
  const [sent, setSent] = useState<EventForm[]>([]);

  return (
    <div className="grid items-start gap-4 sm:grid-cols-2">
      <DemoState title="Interativo: três etapas. Nada sai do navegador.">
        <FormWizard
          schema={eventFormSchema}
          defaultValues={EVENT_DEFAULTS}
          steps={EVENT_STEPS}
          submitLabel="Criar evento"
          onSubmit={async (values) => {
            await saveEvent(values);
            setSent((current) => [...current, values]);
          }}
        />
        <DemoOutput label="Eventos criados" value={sent} />
      </DemoState>
      <DemoState title="Em dialog, dentro de outro formulário, com validação na API">
        <BadgeForm />
      </DemoState>
    </div>
  );
}
