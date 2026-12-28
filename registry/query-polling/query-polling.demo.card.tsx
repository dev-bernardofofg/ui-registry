import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { fakeRequest } from "@/demos/demo-api.util";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";
import { usePolling } from "@/hooks/use-polling";

import {
  DEMO_DELAY_MS,
  INITIAL_STATS,
  SWITCH_INTERVAL_MS,
  SWITCH_TIMEOUT_MS,
} from "./query-polling.demo.constant";
import type {
  IPayment,
  IPollingCardProps,
} from "./query-polling.demo.interface";

export function PollingCard({
  id,
  answers,
  interval,
  timeout,
  delayMs = DEMO_DELAY_MS,
}: IPollingCardProps) {
  const [isStarted, setIsStarted] = useState(false);
  const [stats, setStats] = useState(INITIAL_STATS);
  const callsRef = useRef(0);

  const { data, status, restart } = usePolling({
    queryKey: ["query-polling", id],
    queryFn: async ({ signal }): Promise<IPayment> => {
      const answer = answers[Math.min(callsRef.current, answers.length - 1)];
      callsRef.current += 1;
      setStats(({ calls, running, mostAtOnce }) => ({
        calls: calls + 1,
        running: running + 1,
        mostAtOnce: Math.max(mostAtOnce, running + 1),
      }));
      await fakeRequest({ data: null, delayMs, signal });
      setStats((current) => ({ ...current, running: current.running - 1 }));
      if (!answer || answer === "erro") throw new Error("503");
      return { status: answer };
    },
    isDone: (payment) => payment.status !== "pending",
    interval,
    timeout,
    enabled: isStarted,
  });

  return (
    <DemoState title={id}>
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" onClick={() => setIsStarted(true)}>
          Iniciar
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={restart}>
          Verificar de novo
        </Button>
      </div>
      <DemoOutput
        label={id}
        value={{
          status,
          payment: data?.status,
          calls: stats.calls,
          mostAtOnce: stats.mostAtOnce,
        }}
      />
    </DemoState>
  );
}

export function SwitchCard() {
  const [payment, setPayment] = useState("A");
  const { status } = usePolling({
    queryKey: ["query-polling", "switch", payment],
    queryFn: () => fakeRequest({ data: "pending", delayMs: DEMO_DELAY_MS }),
    isDone: () => false,
    interval: SWITCH_INTERVAL_MS,
    timeout: SWITCH_TIMEOUT_MS,
  });

  return (
    <DemoState title="Troca de pagamento">
      <div className="flex gap-2">
        {["A", "B"].map((option) => (
          <Button
            key={option}
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setPayment(option)}
          >
            Pagamento {option}
          </Button>
        ))}
      </div>
      <DemoOutput label="Troca" value={{ payment, status }} />
    </DemoState>
  );
}
