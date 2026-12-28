import { describe, expect, it } from "vitest";

import {
  isSameValue,
  mergeServerValue,
} from "@/hooks/use-form-query-sync.util";

describe("mergeServerValue", () => {
  it("mantém o digitado e atualiza o resto, também dentro de objeto", () => {
    expect(
      mergeServerValue({
        current: { name: "Ana Nova", address: { city: "Olinda", zip: "1" } },
        initial: { name: "Ana", address: { city: "Recife", zip: "1" } },
        server: { name: "Ana B", address: { city: "Natal", zip: "2" } },
      }),
    ).toEqual({ name: "Ana Nova", address: { city: "Olinda", zip: "2" } });
  });

  it("lista alterada fica inteira, sem misturar linhas", () => {
    const current = [{ name: "Bruno" }, { name: "Carla" }];
    const initial = [{ name: "Bruno" }];
    const server = [{ name: "Davi" }, { name: "Elisa" }, { name: "Fábio" }];
    expect(mergeServerValue({ current, initial, server })).toEqual(current);
    expect(mergeServerValue({ current: initial, initial, server })).toEqual(
      server,
    );
  });

  it("apagar o campo é uma alteração", () => {
    expect(
      mergeServerValue({ current: "", initial: "Ana", server: "Ana B" }),
    ).toBe("");
    expect(
      mergeServerValue({ current: null, initial: 10, server: 20 }),
    ).toBeNull();
  });

  it("chave que o servidor não mandou fica como está", () => {
    expect(
      mergeServerValue({
        current: { name: "Ana", draft: "x" },
        initial: { name: "Ana", draft: "" },
        server: { name: "Ana B" },
      }),
    ).toEqual({ name: "Ana B", draft: "x" });
  });
});

class Money {
  readonly cents: number;
  constructor(cents: number) {
    this.cents = cents;
  }
}
class Meters {
  readonly #value: number;
  constructor(value: number) {
    this.#value = value;
  }
  valueOf() {
    return this.#value;
  }
}

describe("isSameValue", () => {
  it("compara instância de classe pelo conteúdo", () => {
    expect(isSameValue(new Money(10), new Money(10))).toBe(true);
    expect(isSameValue(new Money(10), new Money(20))).toBe(false);
    expect(isSameValue(new Meters(1), new Meters(1))).toBe(true);
    expect(isSameValue(new Meters(1), new Meters(2))).toBe(false);
    expect(isSameValue(new Money(10), { cents: 10 })).toBe(false);
    // Sem conteúdo à vista, vale a identidade.
    expect(isSameValue(new Map([[1, 2]]), new Map([[1, 3]]))).toBe(false);
  });

  it("compara conteúdo, e arquivo por identidade", () => {
    expect(isSameValue({ a: [1, { b: NaN }] }, { a: [1, { b: NaN }] })).toBe(
      true,
    );
    expect(isSameValue({ a: undefined }, {})).toBe(true);
    expect(isSameValue([], {})).toBe(false);
    expect(isSameValue([1], [1, 2])).toBe(false);
    expect(isSameValue(null, undefined)).toBe(false);
    const file = new File(["a"], "a.txt");
    expect(isSameValue(file, file)).toBe(true);
    expect(isSameValue(file, new File(["b"], "b.txt"))).toBe(false);
  });
});
