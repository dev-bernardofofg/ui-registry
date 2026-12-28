import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";

import { toDetailContent } from "./detail-list.util";

describe("toDetailContent", () => {
  it.each([null, undefined, "", "   ", Number.NaN])(
    "%s é vazio, e format não é chamado",
    (value) => {
      const format = vi.fn(() => "R$ 0,00");
      expect(toDetailContent({ label: "x", value, format })).toBeNull();
      expect(format).not.toHaveBeenCalled();
    },
  );

  it("zero e false são dado", () => {
    expect(toDetailContent({ label: "x", value: 0 })).toBe(0);
    expect(toDetailContent({ label: "x", value: false })).toBe("Não");
    expect(toDetailContent({ label: "x", value: true })).toBe("Sim");
    const format = (value: number) => `${value} un.`;
    expect(toDetailContent({ label: "x", value: 0, format })).toBe("0 un.");
  });

  it("lista vazia e format que devolve vazio são vazio", () => {
    expect(toDetailContent({ label: "x", value: [] })).toBeNull();
    const format = () => "";
    expect(toDetailContent({ label: "x", value: "a", format })).toBeNull();
  });

  it("aceita elemento", () => {
    const value = createElement("a", { href: "/pedidos/1" }, "Pedido 1");
    expect(toDetailContent({ label: "x", value })).toBe(value);
  });
});
