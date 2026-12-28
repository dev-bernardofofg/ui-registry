import { useCallback, useState } from "react";

import { FormWizard } from "@/components/form/form-wizard";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";

import { saveEvent } from "./form-wizard.demo.api";
import { BadgeForm } from "./form-wizard.demo.badge";
import { EVENT_DEFAULTS } from "./form-wizard.demo.constant";
import { EventGuard } from "./form-wizard.demo.guard";
import type { EventForm } from "./form-wizard.demo.interface";
import { eventFormSchema } from "./form-wizard.demo.schema";
import { EVENT_STEPS } from "./form-wizard.demo.steps";

export function Demo() {
  const [sent, setSent] = useState<EventForm[]>([]);
  const [guardCount, setGuardCount] = useState(0);
  const countGuard = useCallback(() => setGuardCount((count) => count + 1), []);

  return (
    <div className="grid items-start gap-4 sm:grid-cols-2">
      <DemoState title="Interativo: três etapas. Nada sai do navegador.">
        <FormWizard
          schema={eventFormSchema}
          defaultValues={EVENT_DEFAULTS}
          steps={EVENT_STEPS}
          submitLabel="Criar evento"
          guard={(control) => (
            <EventGuard control={control} onMount={countGuard} />
          )}
          onSubmit={async (values) => {
            await saveEvent(values);
            setSent((current) => [...current, values]);
          }}
        />
        <DemoOutput label="Eventos criados" value={sent} />
        <DemoOutput label="Vezes que o guard montou" value={guardCount} />
      </DemoState>
      <DemoState title="Em dialog, dentro de outro formulário, com validação na API">
        <BadgeForm />
      </DemoState>
    </div>
  );
}
