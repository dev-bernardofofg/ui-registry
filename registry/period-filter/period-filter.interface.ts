import type { ComponentProps } from "react";

import type { Button } from "@/components/ui/button";

// ui-registry: period-filter v0.6.1
// AAAA-MM-DD, com os dois dias dentro do período. Vazio: os dois são "".
export interface IDayRange {
  from: string;
  to: string;
}

export interface IPeriodPreset {
  label: string;
  // Recebe o dia de hoje no fuso do filtro.
  getRange: (today: string) => IDayRange;
}

export interface IPeriodFilterProps extends Omit<
  ComponentProps<typeof Button>,
  | "aria-label"
  | "asChild"
  | "children"
  | "onBlur"
  | "onChange"
  | "onClick"
  | "type"
  | "value"
> {
  value: IDayRange;
  // Só recebe período inteiro, com início antes do fim, ou vazio.
  onChange: (range: IDayRange) => void;
  // Ao sair do botão e ao fechar a lista. Abrir a lista não conta como sair.
  onBlur?: () => void;
  label?: string;
  placeholder?: string;
  presets?: IPeriodPreset[];
  min?: string;
  max?: string;
  timeZone?: string;
}

export interface IPeriodChoice {
  // Primeiro dia clicado, à espera do segundo.
  day: string;
  // Valor e limites na hora do clique.
  context: string;
}

export interface IPeriodLimits {
  min?: string;
  max?: string;
}
