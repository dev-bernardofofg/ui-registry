import type { ComponentProps, ReactNode } from "react";
import type { Control, FieldPathByValue, FieldValues } from "react-hook-form";

import type { InputGroupInput } from "@/components/ui/input-group";

// ui-registry: form-date-field v0.3.0
// AAAA-MM-DD, "" ou, enquanto não é uma data que existe, o texto digitado.
export type DayValue = string | undefined;

type InputProps = Omit<
  ComponentProps<typeof InputGroupInput>,
  | "aria-describedby"
  | "aria-invalid"
  | "defaultValue"
  | "id"
  | "inputMode"
  | "max"
  | "min"
  | "name"
  | "onBlur"
  | "onChange"
  | "onFocus"
  | "onPaste"
  | "ref"
  | "type"
  | "value"
>;

export interface IFormDateFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPathByValue<TFieldValues, DayValue>,
  TTransformedValues,
> extends InputProps {
  control: Control<TFieldValues, unknown, TTransformedValues>;
  name: TName;
  label: ReactNode;
  description?: ReactNode;
  // AAAA-MM-DD. Limitam o calendário. O que a pessoa digita quem barra é o schema.
  min?: string;
  max?: string;
  // Aparece ao sair do campo, antes do envio.
  invalidMessage?: string;
}

export interface IDateInputProps extends Omit<
  ComponentProps<typeof InputGroupInput>,
  "max" | "min" | "onChange" | "onPaste" | "type" | "value"
> {
  text: string;
  mask: string;
  // AAAA-MM-DD marcado no calendário. "" quando não há.
  selectedDay: string;
  min?: string;
  max?: string;
  timeZone?: string;
  onTextChange: (text: string) => void;
  onDaySelect: (day: string) => void;
  // Fechou o calendário e não falta digitar nada.
  onCalendarClose: () => void;
}

export interface IDateTyping {
  text: string;
  caret: number;
}
