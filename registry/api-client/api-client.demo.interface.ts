import type { ReactNode } from "react";

export interface IDemoCall {
  label: string;
  run: (signal: AbortSignal) => Promise<unknown>;
}

export interface ICallPanelProps {
  calls: IDemoCall[];
  output: string;
  children?: ReactNode;
}

export interface ICallOutcome {
  result: "ok" | "erro" | "cancelada";
  data?: unknown;
  name?: string;
  status?: number;
  message?: string;
  fieldErrors?: Record<string, string>;
}
