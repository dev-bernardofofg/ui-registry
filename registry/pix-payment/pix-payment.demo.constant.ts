import type { IPixScenario } from "./pix-payment.demo.interface";

export const SERVER_NOW = "2026-03-10T15:00:00.000Z";
export const LONG_LIFETIME_SECONDS = 300;
export const RENEW_DELAY_MS = 600;
export const DEMO_INTERVAL_MS = 500;
export const PIX_AMOUNT = 149.9;
// Texto de exemplo, sem chave nem recebedor: nenhum banco aceita.
export const PIX_CODE =
  "00020101021226580014br.gov.bcb.pix0136EXEMPLO-SEM-VALOR-NAO-PAGUE-0000000-0015204000053039865406149.905802BR5907EXEMPLO6006RECIFE62070503***6304";

export const SCENARIOS: IPixScenario[] = [
  {
    title: "Interativo",
    lifetimeSeconds: LONG_LIFETIME_SECONDS,
    delayMs: 100,
    isOpen: true,
  },
  {
    title: "Expira em 2 segundos",
    lifetimeSeconds: 2,
    delayMs: 100,
  },
  {
    title: "Prazo acaba com a consulta no ar, e ela diz pago",
    lifetimeSeconds: 2,
    delayMs: 3000,
    paidOnCall: 1,
  },
  {
    title: "Pagou no último segundo, e só a consulta seguinte vê",
    lifetimeSeconds: 2,
    delayMs: 2500,
    paidOnCall: 2,
  },
  {
    title: "Venceu há uma hora",
    lifetimeSeconds: LONG_LIFETIME_SECONDS,
    delayMs: 100,
    expiresAt: "2026-03-10T14:00:00.000Z",
  },
  {
    title: "Status sem conversão",
    lifetimeSeconds: 2,
    delayMs: 100,
    hasWrongStatus: true,
  },
  {
    title: "Código que não cabe em um QR",
    lifetimeSeconds: LONG_LIFETIME_SECONDS,
    delayMs: 100,
    code: "x".repeat(3000),
  },
  {
    title: "Sem código e com prazo sem fuso",
    lifetimeSeconds: LONG_LIFETIME_SECONDS,
    delayMs: 100,
    code: "",
    expiresAt: "2026-03-10T15:05:00",
  },
];
