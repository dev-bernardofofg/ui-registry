import { afterEach, describe, expect, it, vi } from "vitest";

import { createPermissions } from "@/lib/permissions";

import type { IDemoUser } from "./permission-gate.demo.interface";

const { can, getAccess } = createPermissions({
  rules: {
    "order:read": () => true,
    "order:cancel": (user: IDemoUser) => user.role === "manager",
  },
});
const seller: IDemoUser = { name: "Ana", role: "seller" };
const manager: IDemoUser = { name: "Caio", role: "manager" };

describe("can", () => {
  it("segue a regra", () => {
    expect(can(seller, "order:read")).toBe(true);
    expect(can(seller, "order:cancel")).toBe(false);
    expect(can(manager, "order:cancel")).toBe(true);
  });

  it.each([null, undefined])("com usuário %s, nunca pode", (user) => {
    expect(can(user, "order:read")).toBe(false);
  });

  it("nome errado não compila, e sem regra não pode", () => {
    // @ts-expect-error a ação se chama order:cancel
    expect(can(manager, "order:cancell")).toBe(false);
    // @ts-expect-error não é ação
    expect(can(manager, "constructor")).toBe(false);
  });
});

describe("regra que lança erro", () => {
  afterEach(() => vi.restoreAllMocks());

  it("nega e avisa no console, sem derrubar a tela", () => {
    const report = vi.spyOn(console, "error").mockReturnValue();
    const error = new TypeError("permissions não veio");
    const broken = createPermissions({
      rules: {
        "order:cancel": ({ role }: IDemoUser): boolean => {
          if (role === "manager") throw error;
          return true;
        },
      },
    });
    expect(broken.can(manager, "order:cancel")).toBe(false);
    expect(broken.getAccess(manager, "order:cancel")).toBe("denied");
    expect(report).toHaveBeenCalledWith(
      expect.stringContaining("order:cancel"),
      error,
    );
  });
});

describe("getAccess", () => {
  it("carregando não é recusado", () => {
    expect(getAccess(undefined, "order:cancel")).toBe("loading");
    expect(getAccess(null, "order:cancel")).toBe("denied");
    expect(getAccess(seller, "order:cancel")).toBe("denied");
    expect(getAccess(manager, "order:cancel")).toBe("allowed");
  });
});
