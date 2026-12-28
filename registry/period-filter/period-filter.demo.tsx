import { useState } from "react";

import { PeriodFilter } from "@/components/period-filter/period-filter";
import { EMPTY_PERIOD } from "@/components/period-filter/period-filter.constant";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";
import { endOfBrDay, startOfBrDay } from "@/lib/date-br";

import {
  FILLED_PERIOD,
  HALF_PERIOD,
  MAX_DAY,
  MIN_DAY,
} from "./period-filter.demo.constant";

export function Demo() {
  const [period, setPeriod] = useState(EMPTY_PERIOD);
  const [limited, setLimited] = useState(FILLED_PERIOD);
  const [half, setHalf] = useState(HALF_PERIOD);
  const { from, to } = period;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Vazio, com os atalhos">
        <PeriodFilter value={period} onChange={setPeriod} />
        <DemoOutput value={period} />
        {from && (
          <DemoOutput
            label="Para a API"
            value={{ from: startOfBrDay(from), to: endOfBrDay(to) }}
          />
        )}
      </DemoState>
      <DemoState title="Preenchido, com limites e sem atalhos">
        <PeriodFilter
          value={limited}
          onChange={setLimited}
          label="Vendas"
          presets={[]}
          min={MIN_DAY}
          max={MAX_DAY}
        />
        <DemoOutput value={limited} label="Com limites" />
      </DemoState>
      <DemoState title="Pela metade, vindo de uma URL editada: dá para limpar">
        <PeriodFilter value={half} onChange={setHalf} label="Da URL" />
        <DemoOutput value={half} label="Pela metade" />
      </DemoState>
      <DemoState title="Desabilitado">
        <PeriodFilter
          value={FILLED_PERIOD}
          onChange={setLimited}
          label="Fechado"
          disabled
        />
      </DemoState>
    </div>
  );
}
