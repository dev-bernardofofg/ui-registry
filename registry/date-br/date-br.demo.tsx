import { useForm, useWatch } from "react-hook-form";

import { FormTextField } from "@/components/form/form-text-field";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";
import {
  addDays,
  addMonths,
  endOfBrDay,
  isValidDay,
  startOfBrDay,
  toBrDateTime,
  toBrDay,
} from "@/lib/date-br";
import { formatDate } from "@/lib/format-br";

import { DAY_DEFAULTS, LATE_INSTANT, SHORT_DAY } from "./date-br.demo.constant";

export function Demo() {
  const { control } = useForm({ defaultValues: DAY_DEFAULTS });
  const { day = "" } = useWatch({ control });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Somar e filtrar por um dia">
        <FormTextField
          control={control}
          name="day"
          label="Dia"
          description="AAAA-MM-DD"
        />
        {isValidDay(day) ? (
          <DemoOutput
            label="A partir do dia"
            value={{
              "addDays(day, 1)": addDays(day, 1),
              "addMonths(day, 1)": addMonths(day, 1),
              "startOfBrDay(day)": startOfBrDay(day),
              "endOfBrDay(day)": endOfBrDay(day),
            }}
          />
        ) : (
          <DemoOutput label="A partir do dia" value="Dia inválido" />
        )}
      </DemoState>
      <DemoState title="Instante às 22h: o dia é o de São Paulo">
        <DemoOutput
          label="Instante"
          value={{
            instant: LATE_INSTANT,
            "toBrDay(instant)": toBrDay(LATE_INSTANT),
            "toBrDateTime(instant)": toBrDateTime(LATE_INSTANT),
            "formatDate(instant)": formatDate(LATE_INSTANT),
          }}
        />
      </DemoState>
      <DemoState title="Antigo horário de verão: o dia começou à 1h">
        <DemoOutput
          label="Dia de 23 horas"
          value={{
            "startOfBrDay(day)": startOfBrDay(SHORT_DAY),
            "toBrDateTime(startOfBrDay(day))": toBrDateTime(
              startOfBrDay(SHORT_DAY),
            ),
            "endOfBrDay(day)": endOfBrDay(SHORT_DAY),
          }}
        />
      </DemoState>
    </div>
  );
}
