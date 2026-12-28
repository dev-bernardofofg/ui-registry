import { Countdown } from "@/components/countdown/countdown";
import { DemoState } from "@/demos/demo-state";

import { CodeCountdown } from "./countdown.demo.code";
import {
  AN_HOUR_AGO,
  FIVE_MINUTES_LATER,
  SERVER_NOW,
  TWO_DAYS_LATER,
} from "./countdown.demo.constant";
import { SessionCountdown } from "./countdown.demo.session";

export function Demo() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Cinco minutos, pela hora do servidor">
        <Countdown
          expiresAt={FIVE_MINUTES_LATER}
          serverNow={SERVER_NOW}
          className="text-2xl font-semibold"
        />
      </DemoState>
      <DemoState title="Interativo: 12 segundos e um aviso só ao expirar">
        <CodeCountdown />
      </DemoState>
      <DemoState title="Interativo: prazo que muda no meio">
        <SessionCountdown />
      </DemoState>
      <DemoState title="Mais de um dia">
        <Countdown expiresAt={TWO_DAYS_LATER} serverNow={SERVER_NOW} />
      </DemoState>
      <DemoState title="Já expirado">
        <Countdown
          expiresAt={AN_HOUR_AGO}
          serverNow={SERVER_NOW}
          expiredText="Oferta encerrada"
          className="text-destructive"
        />
      </DemoState>
      <DemoState title="Carregando, sem prazo ainda">
        <Countdown expiresAt={undefined} />
      </DemoState>
    </div>
  );
}
