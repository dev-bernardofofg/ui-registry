import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";

import { AXIOS_CALLS, FETCH_CALLS } from "./api-client.demo.constant";
import type {
  ICallOutcome,
  ICallPanelProps,
  IDemoCall,
} from "./api-client.demo.interface";
import { toOutcome } from "./api-client.demo.util";

function CallPanel({ calls, output }: ICallPanelProps) {
  const [outcome, setOutcome] = useState<ICallOutcome | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const handleCall = async ({ run }: IDemoCall) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    setOutcome(null);
    try {
      const data = await run(controller.signal);
      setOutcome({ result: "ok", data });
    } catch (error) {
      setOutcome(toOutcome(error));
    }
  };

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {calls.map((call) => (
          <Button
            key={call.label}
            type="button"
            size="sm"
            variant="outline"
            onClick={() => handleCall(call)}
          >
            {call.label}
          </Button>
        ))}
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => controllerRef.current?.abort()}
        >
          Cancelar
        </Button>
      </div>
      <DemoOutput label={output} value={outcome} />
    </>
  );
}

export function Demo() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Cliente com fetch: a resposta é simulada, sem rede">
        <CallPanel calls={FETCH_CALLS} output="Resultado" />
      </DemoState>
      <DemoState title="Projeto com axios: toApiError(error)">
        <CallPanel calls={AXIOS_CALLS} output="Erro normalizado" />
      </DemoState>
    </div>
  );
}
