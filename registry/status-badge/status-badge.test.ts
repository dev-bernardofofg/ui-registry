import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { createStatusBadge } from "./status-badge";
import { STATUS_TONES, UNKNOWN_STATUS } from "./status-badge.constant";
import { ORDER_STATUS } from "./status-badge.demo.constant";
import type { OrderStatus } from "./status-badge.demo.interface";
import type { IStatusOption } from "./status-badge.interface";
import { findStatusOption } from "./status-badge.util";

describe("status que falta no mapa", () => {
  it("falha no tsc", () => {
    const { paid } = ORDER_STATUS;
    // @ts-expect-error faltam os outros status
    const incomplete: Record<OrderStatus, IStatusOption> = { paid };
    // @ts-expect-error faltam os outros status
    createStatusBadge<OrderStatus>({ paid });
    expect(incomplete).toBeDefined();
  });
});

describe("findStatusOption", () => {
  it("acha o status", () => {
    expect(findStatusOption(ORDER_STATUS, "paid", "?")).toBe(ORDER_STATUS.paid);
  });

  it.each([
    "novo",
    "",
    "PAID",
    "constructor",
    "toString",
    "__proto__",
    null,
    undefined,
  ])("%s vira o texto neutro", (status) => {
    expect(findStatusOption(ORDER_STATUS, status, "Outro")).toEqual({
      label: "Outro",
      tone: "neutral",
    });
  });
});

describe("StatusBadge", () => {
  const StatusBadge = createStatusBadge(ORDER_STATUS);

  it("mostra texto e ícone, e não só cor", () => {
    const html = renderToStaticMarkup(
      createElement(StatusBadge, { status: "canceled" }),
    );
    expect(html).toContain("Cancelado");
    expect(html).toContain("<svg");
  });

  it("não mostra o código cru da API", () => {
    const html = renderToStaticMarkup(
      createElement(StatusBadge, { status: "SOME_NEW_STATUS" }),
    );
    expect(html).toContain(UNKNOWN_STATUS.label);
    expect(html).not.toContain("SOME_NEW_STATUS");
  });

  it("cada tom tem o seu ícone", () => {
    const icons = Object.values(STATUS_TONES).map(({ icon }) => icon);
    expect(new Set(icons).size).toBe(icons.length);
  });
});
