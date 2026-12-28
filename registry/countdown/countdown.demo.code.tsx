import { useState } from "react";

import { Countdown } from "@/components/countdown/countdown";
import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";

import { SERVER_NOW, TWELVE_SECONDS_LATER } from "./countdown.demo.constant";

export function CodeCountdown() {
  const [attempt, setAttempt] = useState(0);
  const [expiredCount, setExpiredCount] = useState(0);
  const [isExpired, setIsExpired] = useState(false);

  const handleStart = () => {
    setAttempt(attempt + 1);
    setIsExpired(false);
  };

  return (
    <>
      <p className="text-sm">
        Código válido por{" "}
        <Countdown
          key={attempt}
          expiresAt={attempt ? TWELVE_SECONDS_LATER : null}
          serverNow={SERVER_NOW}
          className="font-medium"
          onExpire={() => {
            setExpiredCount(expiredCount + 1);
            setIsExpired(true);
          }}
        />
      </p>
      <Button
        type="button"
        variant="outline"
        className="self-start"
        disabled={attempt > 0 && !isExpired}
        onClick={handleStart}
      >
        Enviar código
      </Button>
      <DemoOutput label="Vezes que expirou" value={expiredCount} />
    </>
  );
}
