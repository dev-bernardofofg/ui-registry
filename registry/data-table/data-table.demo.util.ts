import {
  DAYS_IN_CYCLE,
  DEMO_ORDER_COUNT,
  FIRST_NAMES,
  FIRST_ORDER_NUMBER,
  LAST_NAMES,
  MONTHS_IN_CYCLE,
  PRICE_CYCLE,
  PRICE_STEP,
} from "./data-table.demo.constant";
import type { IDemoOrder, OrderStatus } from "./data-table.demo.interface";

const toTwoDigits = (value: number) => String(value).padStart(2, "0");

function pickStatus(position: number): OrderStatus {
  if (position % 7 === 3) return "canceled";
  if (position % 3 === 1) return "pending";
  return "paid";
}

// Sem sorteio e sem relógio: a mesma lista em toda visita.
export const createDemoOrders = (): IDemoOrder[] =>
  Array.from({ length: DEMO_ORDER_COUNT }, (_, position) => {
    const month = toTwoDigits((position % MONTHS_IN_CYCLE) + 1);
    const day = toTwoDigits(((position * 5) % DAYS_IN_CYCLE) + 1);
    const priceSteps = ((position * 31) % PRICE_CYCLE) + 1;
    const number = FIRST_ORDER_NUMBER + position;
    return {
      id: `order-${number}`,
      code: `PED-${number}`,
      customer: `${FIRST_NAMES[position % FIRST_NAMES.length]} ${LAST_NAMES[position % LAST_NAMES.length]}`,
      status: pickStatus(position),
      total: Math.round(priceSteps * PRICE_STEP * 100) / 100,
      createdAt: `2026-${month}-${day}T23:30:00Z`,
    };
  });
