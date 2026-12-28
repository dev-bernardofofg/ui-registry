import type {
  IPixCharge,
  PixChargeStatus,
} from "@/components/pix-payment/pix-payment.interface";

export interface IPixScenario {
  title: string;
  lifetimeSeconds: number;
  // Tempo de resposta de cada consulta.
  delayMs: number;
  // A partir de qual consulta a API responde pago. Sem ela, nunca.
  paidOnCall?: number;
  isOpen?: boolean;
  // Nome de status que o item não conhece.
  hasWrongStatus?: boolean;
  // No lugar dos valores certos: o que uma API com defeito mandaria.
  code?: string;
  expiresAt?: string;
}

export interface IPixCardProps {
  scenario: IPixScenario;
}

export interface IFakePixApi {
  checkStatus: (id: string, signal: AbortSignal) => Promise<PixChargeStatus>;
  renew: () => Promise<IPixCharge>;
  pay: () => void;
  setFailing: (isFailing: boolean) => void;
}
