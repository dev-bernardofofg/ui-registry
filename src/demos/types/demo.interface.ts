import type { ReactNode } from "react";
import type { Control, FieldValues } from "react-hook-form";

export interface IDemoStateProps {
  title: string;
  children: ReactNode;
}

export interface IDemoOutputProps {
  value: unknown;
  // Dois na mesma demo pedem rótulos diferentes: é por ele que o roteiro acha o valor.
  label?: string;
}

export interface IDemoValuesProps<
  TFieldValues extends FieldValues,
  TTransformedValues,
> {
  control: Control<TFieldValues, unknown, TTransformedValues>;
  label?: string;
}

export interface IFakeRequestInput<TData> {
  data: TData;
  delayMs?: number;
  // Com ele, a chamada falha depois da espera.
  error?: Error;
  signal?: AbortSignal;
}

export interface IFakeReply {
  status?: number;
  body?: unknown;
  delayMs?: number;
}

export type FakeHandler = (
  request: Request,
) => IFakeReply | Promise<IFakeReply>;
