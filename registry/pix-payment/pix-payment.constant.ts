import {
  CircleAlertIcon,
  CircleCheckIcon,
  ClockAlertIcon,
  HourglassIcon,
} from "lucide-react";

import type { PixChargeStatus, PixPaymentView } from "./pix-payment.interface";

// ui-registry: pix-payment v0.4.0
export const CHARGE_STATUSES: PixChargeStatus[] = [
  "pending",
  "paid",
  "expired",
];
export const QUERY_KEY = "pix-payment";
export const PIX_INTERVAL_MS = 3000;
// Expirado ou com a API fora, a consulta continua, mais espaçada.
export const SLOW_INTERVAL_MS = 10_000;
// Tempo de um clique duplo.
export const RENEW_LOCK_MS = 500;
export const MAX_CONSECUTIVE_ERRORS = 3;
// Quem paga no último segundo só aparece como pago um pouco depois do prazo.
export const CONFIRMATION_WINDOW_MS = 60_000;
// Essa espera acabou: a consulta que decide sai logo, sem esperar o intervalo inteiro.
export const LAST_CHECK_DELAY_MS = 300;

// Quatro módulos em volta: sem a margem, muitos leitores não acham o código.
export const QR_OPTIONS = { ecc: "M", border: 4 } as const;

export const STATUS_ERROR =
  "pix-payment: checkStatus precisa devolver pending, paid ou expired. Recebido:";
export const DEADLINE_ERROR =
  "pix-payment: expiresAt sem Z nem deslocamento. A tela fica sem contagem de prazo. Recebido:";
export const PIX_LABEL = "Pagamento com Pix";
export const VIEW_CONTENT = {
  waiting: { title: "Aguardando pagamento", Icon: HourglassIcon },
  checking: { title: "Conferindo o pagamento", Icon: HourglassIcon },
  paid: { title: "Pagamento confirmado", Icon: CircleCheckIcon },
  expired: { title: "Código expirado", Icon: ClockAlertIcon },
  error: {
    title: "Não foi possível conferir o pagamento",
    Icon: CircleAlertIcon,
  },
};

export const VIEW_HINTS: Partial<Record<PixPaymentView, string>> = {
  checking:
    "O prazo acabou. Se você já pagou, aguarde: a confirmação pode demorar até um minuto.",
  expired:
    "Se você já pagou, não pague de novo: a confirmação pode demorar alguns minutos, e esta tela continua conferindo.",
  error:
    "Se você já pagou, não pague de novo. Esta tela continua tentando sozinha.",
};
