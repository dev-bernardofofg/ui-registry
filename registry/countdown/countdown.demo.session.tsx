import { useState } from "react";

import { Countdown } from "@/components/countdown/countdown";
import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";

import {
  FIVE_MINUTES_LATER,
  SERVER_NOW,
  TEN_MINUTES_LATER,
  THREE_SECONDS_BEFORE,
} from "./countdown.demo.constant";

export function SessionCountdown() {
  const [expiresAt, setExpiresAt] = useState(FIVE_MINUTES_LATER);
  const [serverNow, setServerNow] = useState(SERVER_NOW);
  const [endedCount, setEndedCount] = useState(0);

  return (
    <>
      <p className="text-sm">
        A sessão acaba em{" "}
        <Countdown
          expiresAt={expiresAt}
          serverNow={serverNow}
          className="font-medium"
          onExpire={() => setEndedCount(endedCount + 1)}
        />
      </p>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => setExpiresAt(TEN_MINUTES_LATER)}
        >
          Mais 5 minutos
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => setServerNow(THREE_SECONDS_BEFORE)}
        >
          Servidor diz: faltam 3 s
        </Button>
      </div>
      <DemoOutput label="Vezes que acabou" value={endedCount} />
    </>
  );
}
