"use client";

// ui-registry: period-filter v0.3.0
import { cn } from "cn";
import { CalendarIcon } from "lucide-react";
import { useId, useState } from "react";
import type { DateRange, Matcher } from "react-day-picker";
import { ptBR } from "react-day-picker/locale";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { fromCalendarDate, toCalendarDate, todayBr } from "@/lib/date-br";

import {
  EMPTY_CHOICE,
  EMPTY_PERIOD,
  PERIOD_PRESETS,
} from "./period-filter.constant";
import type { IDayRange, IPeriodFilterProps } from "./period-filter.interface";
import {
  hasPeriod,
  isInsideLimits,
  isSamePeriod,
  toCalendarDay,
  toPeriod,
  toPeriodText,
} from "./period-filter.util";

export function PeriodFilter({
  value,
  onChange,
  onBlur,
  label = "Período",
  placeholder = "Escolha o período",
  presets = PERIOD_PRESETS,
  min,
  max,
  timeZone,
  className,
  "aria-labelledby": labelledBy,
  ...buttonProps
}: IPeriodFilterProps) {
  const textId = useId();
  const [isOpen, setIsOpen] = useState(false);
  // Lido ao abrir: no servidor, ou na página aberta desde ontem, hoje pode ser outro dia.
  const [today, setToday] = useState("");
  const [choice, setChoice] = useState(EMPTY_CHOICE);

  // Valor ou limite trocado de fora com a lista aberta: o primeiro clique não vale mais.
  const context = [value.from, value.to, min, max].join();
  let firstDay = "";
  if (choice.context === context) firstDay = choice.day;

  const hasValue = hasPeriod(value);
  const text = toPeriodText(value) || placeholder;
  let buttonName: string | undefined = `${label}: ${text}`;
  if (labelledBy) buttonName = undefined;

  const handleOpenChange = (nextIsOpen: boolean) => {
    if (nextIsOpen) setToday(todayBr(timeZone));
    else onBlur?.();
    setChoice(EMPTY_CHOICE);
    setIsOpen(nextIsOpen);
  };

  const commit = (range: IDayRange) => {
    onChange(range);
    handleOpenChange(false);
  };

  // O período do calendário chega completo já no primeiro clique. Só o dia clicado interessa.
  const handleSelect = (_range: DateRange | undefined, date: Date) => {
    const day = fromCalendarDate(date);
    if (!firstDay) {
      setChoice({ day, context });
      return;
    }
    commit(toPeriod(firstDay, day));
  };

  const handleBlur = () => {
    // Abrir o calendário também tira o foco do botão, e a pessoa ainda está escolhendo.
    if (!isOpen) onBlur?.();
  };

  let selected: DateRange | undefined;
  if (hasValue) {
    selected = { from: toCalendarDay(value.from), to: toCalendarDay(value.to) };
  }
  if (firstDay) selected = { from: toCalendarDay(firstDay), to: undefined };

  const minDate = toCalendarDay(min);
  const maxDate = toCalendarDay(max);
  const outsideLimits: Matcher[] = [];
  if (minDate) outsideLimits.push({ before: minDate });
  if (maxDate) outsideLimits.push({ after: maxDate });

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          {...buttonProps}
          type="button"
          aria-label={buttonName}
          aria-labelledby={labelledBy && `${labelledBy} ${textId}`}
          onBlur={handleBlur}
          className={cn("justify-start font-normal", className)}
        >
          <CalendarIcon className="text-muted-foreground" />
          <span
            id={textId}
            className={cn("truncate", !hasValue && "text-muted-foreground")}
          >
            {text}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        aria-label={label}
        className="flex max-h-(--radix-popover-content-available-height) w-auto max-w-[calc(100vw-1rem)] flex-col overflow-y-auto p-0 sm:flex-row"
      >
        {today && presets.length > 0 && (
          <div
            role="group"
            aria-label="Atalhos"
            className="flex max-w-70 flex-wrap gap-1 border-b p-2 sm:max-w-none sm:flex-col sm:border-r sm:border-b-0"
          >
            {presets.map((preset) => {
              const range = preset.getRange(today);
              return (
                <Button
                  key={preset.label}
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="justify-start font-normal aria-pressed:bg-accent aria-pressed:text-accent-foreground"
                  aria-pressed={isSamePeriod(range, value)}
                  disabled={!isInsideLimits(range, { min, max })}
                  onClick={() => commit(range)}
                >
                  {preset.label}
                </Button>
              );
            })}
          </div>
        )}
        {today && (
          <div className="flex flex-col">
            <Calendar
              mode="range"
              autoFocus
              locale={ptBR}
              weekStartsOn={0}
              today={toCalendarDate(today)}
              selected={selected}
              defaultMonth={selected?.from}
              startMonth={minDate}
              endMonth={maxDate}
              disabled={outsideLimits}
              onSelect={handleSelect}
            />
            <div className="flex min-h-11 items-center justify-between gap-2 border-t px-3 py-1.5">
              <p role="status" className="text-xs text-muted-foreground">
                {firstDay ? "Escolha o último dia" : "Escolha o primeiro dia"}
              </p>
              {/* Só uma das pontas também conta: é o que sobra de uma URL editada. */}
              {(value.from || value.to) && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => commit(EMPTY_PERIOD)}
                >
                  Limpar
                </Button>
              )}
            </div>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
