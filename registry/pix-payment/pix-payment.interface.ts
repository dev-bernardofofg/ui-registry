import type { QueryState } from "@tanstack/react-query";

// ui-registry: pix-payment v0.3.0
export type PixChargeStatus = "pending" | "paid" | "expired";

// checking: o prazo acabou, e o banco ainda pode confirmar. error: não deu para saber.
export type PixPaymentView =
  "waiting" | "checking" | "paid" | "expired" | "error";

export interface IPixCharge {
  id: string;
  // O Pix copia e cola, pronto da API. O QR code é este mesmo texto.
  code: string;
  // Em reais.
  amount: number;
  // Instante ISO, com Z ou deslocamento.
  expiresAt: string;
  // Hora do servidor na mesma resposta. Corrige relógio errado na máquina.
  serverNow?: string;
  // Quando a resposta chegou, em ms: é o dataUpdatedAt do TanStack Query.
  receivedAt?: number;
}

export interface IPixPaymentProps {
  charge: IPixCharge;
  checkStatus: (
    chargeId: string,
    signal: AbortSignal,
  ) => Promise<PixChargeStatus>;
  // Gera outra cobrança. A tela recomeça quando a nova chega em charge.
  onRenew: () => void;
  isRenewing?: boolean;
  onPaid?: () => void;
  // Em milissegundos.
  interval?: number;
  className?: string;
}

export interface IPixCheck {
  status: PixChargeStatus;
  // A consulta saiu depois do tempo de confirmação: "pending" aqui quer dizer expirado.
  isAfterWindow: boolean;
}

export interface IPixViewInput {
  check: IPixCheck | undefined;
  hasFailed: boolean;
  hasDeadlinePassed: boolean;
}

export type PixCheckTimes = Pick<
  QueryState,
  "dataUpdatedAt" | "errorUpdatedAt"
>;

export interface IPixIntervalInput {
  state: PixCheckTimes & { data: IPixCheck | undefined };
  isWindowClosed: boolean;
  interval: number;
}

export interface IPixDeadline {
  chargeKey: string;
  confirmationMs: number;
}

export interface IPixStatusInput extends Pick<IPixPaymentProps, "checkStatus"> {
  charge: IPixCharge;
  interval: number;
}

export interface IPixStatus {
  view: PixPaymentView;
  // Muda quando chega outra cobrança.
  chargeKey: string;
  hasDeadlinePassed: boolean;
  handleExpire: () => void;
  recheck: () => Promise<void>;
}

export interface IPixQrCodeProps {
  code: string;
}
