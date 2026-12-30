"use client";

// ui-registry: form-date-field v0.6.1
import { CalendarIcon } from "lucide-react";
import { type ChangeEvent, type ClipboardEvent, useRef, useState } from "react";
import type { Matcher } from "react-day-picker";
import { ptBR } from "react-day-picker/locale";

import {
  readCaret,
  readInputDetails,
  toMaskEdit,
  writeInput,
} from "@/components/form/form-text-field.util";
import { Calendar } from "@/components/ui/calendar";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { fromCalendarDate, toCalendarDate, todayBr } from "@/lib/date-br";

import { TYPED_INPUT_TYPE } from "./form-date-field.constant";
import type { IDateInputProps } from "./form-date-field.interface";
import {
  fromIsoStart,
  maskDigits,
  padTypedPart,
  toCalendarLimit,
  toPastedText,
} from "./form-date-field.util";

export function DateInput({
  text,
  mask,
  selectedDay,
  min,
  max,
  timeZone,
  disabled,
  readOnly,
  onTextChange,
  onDaySelect,
  onCalendarClose,
  ...inputProps
}: IDateInputProps) {
  const groupRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  // Lido ao abrir: no servidor, ou na página aberta desde ontem, hoje pode ser outro dia.
  const [today, setToday] = useState("");

  const maskText = (value: string) => maskDigits(value, mask);

  const handleOpenChange = (nextIsOpen: boolean) => {
    if (nextIsOpen) setToday(todayBr(timeZone));
    setIsOpen(nextIsOpen);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const { inputType } = readInputDetails(event.nativeEvent);
    let typing = { text: fromIsoStart(input.value), caret: readCaret(input) };
    if (inputType === TYPED_INPUT_TYPE) typing = padTypedPart(typing);
    const edit = toMaskEdit({
      ...typing,
      previousText: text,
      inputType,
      mask: maskText,
    });
    writeInput(input, edit);
    onTextChange(edit.text);
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    if (readOnly) return;
    const pasted = toPastedText(event.clipboardData.getData("text"), mask);
    if (pasted === null) return;
    event.preventDefault();
    onTextChange(pasted);
  };

  const handleDaySelect = (date: Date) => {
    onDaySelect(fromCalendarDate(date));
    setIsOpen(false);
  };

  const handleCloseAutoFocus = (event: Event) => {
    const input = groupRef.current?.querySelector("input");
    const isIncomplete = Boolean(text) && text.length < mask.length;
    if (!input || !isIncomplete) {
      onCalendarClose();
      return;
    }
    // Falta digitar, como a hora depois do dia: o foco volta para o texto, e não para o botão.
    event.preventDefault();
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  };

  const minDate = toCalendarLimit(min);
  const maxDate = toCalendarLimit(max);
  const outsideLimits: Matcher[] = [];
  if (minDate) outsideLimits.push({ before: minDate });
  if (maxDate) outsideLimits.push({ after: maxDate });

  return (
    <InputGroup ref={groupRef} data-disabled={disabled}>
      <InputGroupInput
        autoComplete="off"
        {...inputProps}
        value={text}
        onChange={handleChange}
        onPaste={handlePaste}
        type="text"
        inputMode="numeric"
        disabled={disabled}
        readOnly={readOnly}
      />
      <InputGroupAddon align="inline-end">
        <Popover open={isOpen} onOpenChange={handleOpenChange}>
          <PopoverTrigger asChild>
            <InputGroupButton
              size="icon-xs"
              aria-label="Abrir calendário"
              disabled={disabled || readOnly}
            >
              <CalendarIcon />
            </InputGroupButton>
          </PopoverTrigger>
          <PopoverContent
            align="end"
            className="w-auto p-0"
            aria-label="Calendário"
            onCloseAutoFocus={handleCloseAutoFocus}
          >
            {today && (
              <Calendar
                mode="single"
                required
                autoFocus
                locale={ptBR}
                weekStartsOn={0}
                today={toCalendarDate(today)}
                selected={toCalendarLimit(selectedDay)}
                defaultMonth={toCalendarLimit(selectedDay)}
                startMonth={minDate}
                endMonth={maxDate}
                disabled={outsideLimits}
                onSelect={handleDaySelect}
              />
            )}
          </PopoverContent>
        </Popover>
      </InputGroupAddon>
    </InputGroup>
  );
}
