import type { ComponentProps } from "react";

// ui-registry: countdown v0.5.0
export interface ICountdownInput {
  // Instante ISO, com Z ou deslocamento. Vazio enquanto o dado não chegou.
  expiresAt: string | null | undefined;
  // Hora do servidor na resposta que trouxe o prazo. Corrige relógio errado na máquina.
  serverNow?: string;
  // Quando a resposta chegou, em ms: é o dataUpdatedAt do TanStack Query.
  receivedAt?: number;
  onExpire?: () => void;
}

export interface ICountdown {
  // null: sem prazo, ou no primeiro HTML sem serverNow.
  remainingSeconds: number | null;
  isExpired: boolean;
}

export interface ICountdownProps
  extends ICountdownInput, Omit<ComponentProps<"span">, "children"> {
  expiredText?: string;
}

export type ServerClockInput = Pick<
  ICountdownInput,
  "receivedAt" | "serverNow"
>;

export interface IServerClock {
  readNow: () => number;
  // Hora da resposta do servidor, ou null sem serverNow.
  serverTime: number | null;
}

export interface ICountdownStoreInput {
  expiresAt: ICountdownInput["expiresAt"];
  clock: IServerClock;
}

export interface ICountdownStore {
  subscribe: (notify: () => void) => () => void;
  readRemaining: () => number | null;
  readInitial: () => number | null;
}

export interface IAnnouncement {
  maxSeconds: number;
  text: string;
}
