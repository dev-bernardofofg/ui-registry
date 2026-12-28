export type PaymentStatus = "pending" | "paid" | "refused";

export interface IPayment {
  status: PaymentStatus;
}

export interface IPollingCardProps {
  id: string;
  // Uma resposta por chamada. A última se repete.
  answers: (PaymentStatus | "erro")[];
  interval: number;
  timeout: number;
  delayMs?: number;
}

export interface IPollingStats {
  calls: number;
  running: number;
  mostAtOnce: number;
}
