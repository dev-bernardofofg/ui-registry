import { encode } from "uqr";
import { describe, expect, it } from "vitest";

import type {
  IPixCharge,
  IPixCheck,
  PixPaymentView,
} from "@/components/pix-payment/pix-payment.interface";
import {
  hasFailed,
  toConfirmationMs,
  toInterval,
  toPixView,
  toQrPath,
} from "@/components/pix-payment/pix-payment.util";

const pending: IPixCheck = { status: "pending", isAfterWindow: false };
const lastPending: IPixCheck = { status: "pending", isAfterWindow: true };
const paid: IPixCheck = { status: "paid", isAfterWindow: false };
const latePaid: IPixCheck = { status: "paid", isAfterWindow: true };
const expired: IPixCheck = { status: "expired", isAfterWindow: false };

const NOW = Date.parse("2026-03-10T15:00:00.000Z");
const charge: IPixCharge = {
  id: "1",
  code: "x",
  amount: 1,
  expiresAt: "2026-03-10T15:00:00.000Z",
};

describe("toPixView", () => {
  it.each<[string, IPixCheck | undefined, boolean, boolean, PixPaymentView]>([
    ["antes da primeira resposta", undefined, false, false, "waiting"],
    ["pendente no prazo", pending, false, false, "waiting"],
    ["pendente logo depois do prazo", pending, false, true, "checking"],
    ["pendente depois da confirmação", lastPending, false, true, "expired"],
    ["pago no prazo", paid, false, true, "paid"],
    ["pago minutos depois do prazo", latePaid, false, true, "paid"],
    ["a API expira antes do relógio", expired, false, false, "expired"],
    ["falha no prazo", pending, true, false, "error"],
    ["falha depois do prazo não vira expirado", pending, true, true, "error"],
    ["falha depois de expirado continua", lastPending, true, true, "expired"],
    ["pago, e depois falha", paid, true, true, "paid"],
  ])("%s", (_name, check, isFailing, hasDeadlinePassed, expected) => {
    const input = { check, hasFailed: isFailing, hasDeadlinePassed };
    expect(toPixView(input)).toBe(expected);
  });
});

it("hasFailed vale até uma consulta dar certo, também durante a nova tentativa", () => {
  expect(hasFailed(undefined)).toBe(false);
  expect(hasFailed({ dataUpdatedAt: 0, errorUpdatedAt: 0 })).toBe(false);
  expect(hasFailed({ dataUpdatedAt: 0, errorUpdatedAt: 5 })).toBe(true);
  expect(hasFailed({ dataUpdatedAt: 9, errorUpdatedAt: 5 })).toBe(false);
});

describe("toInterval", () => {
  it.each<[string, IPixCheck | undefined, number, boolean, number]>([
    ["no prazo, o do projeto", pending, 0, false, 3000],
    ["a consulta que decide sai logo", pending, 0, true, 300],
    ["expirado continua, mais espaçado", lastPending, 0, true, 10_000],
    ["expirado pela API também continua", expired, 0, false, 10_000],
    ["com a API fora continua, mais espaçado", pending, 9, true, 10_000],
  ])("%s", (_name, data, errorUpdatedAt, isWindowClosed, expected) => {
    const state = { data, dataUpdatedAt: 1, errorUpdatedAt };
    expect(toInterval({ state, isWindowClosed, interval: 3000 })).toBe(
      expected,
    );
  });

  it("intervalo maior do projeto vale também nos casos espaçados", () => {
    const state = { data: expired, dataUpdatedAt: 1, errorUpdatedAt: 0 };
    expect(toInterval({ state, isWindowClosed: false, interval: 30_000 })).toBe(
      30_000,
    );
  });
});

describe("toConfirmationMs", () => {
  it.each<[string, Partial<IPixCharge>, number, number]>([
    ["venceu agora", {}, NOW, 60_000],
    ["venceu há 20 segundos", {}, NOW + 20_000, 40_000],
    ["venceu ontem", {}, NOW + 86_400_000, 0],
    [
      "relógio da máquina adiantado não conta",
      { serverNow: "2026-03-10T14:59:00.000Z" },
      NOW + 3_600_000,
      60_000,
    ],
    [
      "tempo desde a resposta do servidor",
      { serverNow: "2026-03-10T14:59:00.000Z", receivedAt: 1000 },
      91_000,
      30_000,
    ],
    ["serverNow que não dá para ler", { serverNow: "ontem" }, NOW, 60_000],
  ])("%s", (_name, patch, date, expected) => {
    expect(toConfirmationMs({ ...charge, ...patch }, date)).toBe(expected);
  });
});

it.each(["", "x".repeat(3000)])(
  "sem QR para código vazio ou longo demais",
  (code) => {
    expect(toQrPath(code)).toBeNull();
  },
);

it("toQrPath desenha os mesmos módulos do código, com a margem", () => {
  const code = "00020101021226580014br.gov.bcb.pix".repeat(5);
  const qr = toQrPath(code);
  if (!qr) throw new Error("sem QR");
  const { path, size } = qr;
  const drawn = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false),
  );
  for (const [, x, y, width] of path.matchAll(/M(\d+) (\d+)h(\d+)/g)) {
    for (let step = 0; step < Number(width); step++) {
      const row = drawn[Number(y)];
      if (row) row[Number(x) + step] = true;
    }
  }
  expect(drawn).toEqual(encode(code, { ecc: "M", border: 4 }).data);
  expect(drawn.slice(0, 4).flat()).not.toContain(true);
});
