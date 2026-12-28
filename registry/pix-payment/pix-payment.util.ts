import { encode } from "uqr";

import { isValidInstant, toTimestamp } from "@/lib/date-br";

import {
  CONFIRMATION_WINDOW_MS,
  LAST_CHECK_DELAY_MS,
  QR_OPTIONS,
  SLOW_INTERVAL_MS,
} from "./pix-payment.constant";
import type {
  IPixCharge,
  IPixCheck,
  IPixIntervalInput,
  IPixViewInput,
  PixCheckTimes,
  PixPaymentView,
} from "./pix-payment.interface";

// ui-registry: pix-payment v0.5.0
// Pela hora, e não pelo status: sem resposta anterior, ele volta a "pending" a cada nova tentativa, e o aviso piscaria.
export function hasFailed(times: PixCheckTimes | undefined) {
  if (!times) return false;
  return times.errorUpdatedAt > times.dataUpdatedAt;
}

const isExpiredCheck = ({ status, isAfterWindow }: IPixCheck) =>
  status === "expired" || isAfterWindow;

export function toPixView({
  check,
  hasFailed: isFailing,
  hasDeadlinePassed,
}: IPixViewInput): PixPaymentView {
  // Pago vem antes de tudo: o relógio da tela nunca esconde um pagamento.
  if (check?.status === "paid") return "paid";
  if (check && isExpiredCheck(check)) return "expired";
  if (isFailing) return "error";
  if (hasDeadlinePassed) return "checking";
  return "waiting";
}

export function toInterval({
  state,
  isWindowClosed,
  interval,
}: IPixIntervalInput) {
  const { data } = state;
  if (hasFailed(state) || (data && isExpiredCheck(data))) {
    return Math.max(interval, SLOW_INTERVAL_MS);
  }
  if (isWindowClosed) return LAST_CHECK_DELAY_MS;
  return interval;
}

// Instante que não dá para ler derrubaria a tela de pagamento: sem o prazo, quem encerra é a API.
export const toReadableInstant = (instant: string | undefined) =>
  instant && isValidInstant(instant) ? instant : undefined;

// Quanto ainda esperar pela confirmação. Cobrança que venceu faz tempo não passa por essa espera de novo.
export function toConfirmationMs(
  { expiresAt, serverNow, receivedAt }: IPixCharge,
  date: number,
) {
  const serverInstant = toReadableInstant(serverNow);
  let now = date;
  if (serverInstant) {
    now = toTimestamp(serverInstant);
    if (receivedAt) now += date - receivedAt;
  }
  const lateMs = Math.max(now - toTimestamp(expiresAt), 0);
  return Math.max(CONFIRMATION_WINDOW_MS - lateMs, 0);
}

function encodeQr(code: string) {
  try {
    return encode(code, QR_OPTIONS);
  } catch {
    return null;
  }
}

// Um traço por sequência de módulos escuros da linha. null: código vazio, ou longo demais para um QR.
export function toQrPath(code: string) {
  const qr = code ? encodeQr(code) : null;
  if (!qr) return null;
  const { data, size } = qr;
  let path = "";
  data.forEach((row, y) => {
    let start = 0;
    row.forEach((isDark, x) => {
      if (!isDark) {
        start = x + 1;
        return;
      }
      if (row[x + 1]) return;
      const width = x + 1 - start;
      path += `M${start} ${y}h${width}v1h-${width}z`;
    });
  });
  return { path, size };
}
