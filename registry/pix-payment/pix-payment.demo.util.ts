import type { IPixCharge } from "@/components/pix-payment/pix-payment.interface";
import { fakeRequest } from "@/demos/demo-api.util";

import {
  LONG_LIFETIME_SECONDS,
  PIX_AMOUNT,
  PIX_CODE,
  RENEW_DELAY_MS,
  SERVER_NOW,
} from "./pix-payment.demo.constant";
import type { IFakePixApi, IPixScenario } from "./pix-payment.demo.interface";

const pad = (value: number) => String(value).padStart(2, "0");

function createCharge(
  title: string,
  attempt: number,
  lifetimeSeconds: number,
): IPixCharge {
  const minutes = Math.floor(lifetimeSeconds / 60);
  return {
    id: `${title} ${attempt}`,
    code: `${PIX_CODE}${pad(attempt)}`,
    amount: PIX_AMOUNT,
    serverNow: SERVER_NOW,
    expiresAt: `2026-03-10T15:${pad(minutes)}:${pad(lifetimeSeconds % 60)}.000Z`,
  };
}

export function createFirstCharge(scenario: IPixScenario) {
  const { title, lifetimeSeconds, code, expiresAt } = scenario;
  const charge = createCharge(title, 1, lifetimeSeconds);
  if (code !== undefined) charge.code = code;
  if (expiresAt) charge.expiresAt = expiresAt;
  return charge;
}

export function createFakePixApi({
  title,
  delayMs,
  paidOnCall = Number.POSITIVE_INFINITY,
  hasWrongStatus = false,
}: IPixScenario): IFakePixApi {
  let callCount = 0;
  let isPaid = false;
  let isFailing = false;
  return {
    checkStatus: (_id, signal) => {
      callCount += 1;
      const error = isFailing ? new Error("503") : undefined;
      if (hasWrongStatus) {
        return fakeRequest({ data: JSON.parse('"PAGO"'), delayMs, signal });
      }
      const status = isPaid || callCount >= paidOnCall ? "paid" : "pending";
      return fakeRequest({ data: status, delayMs, error, signal });
    },
    renew: () =>
      fakeRequest({
        data: createCharge(title, 2, LONG_LIFETIME_SECONDS),
        delayMs: RENEW_DELAY_MS,
        error: isFailing ? new Error("503") : undefined,
      }),
    pay: () => {
      isPaid = true;
    },
    setFailing: (next) => {
      isFailing = next;
    },
  };
}
