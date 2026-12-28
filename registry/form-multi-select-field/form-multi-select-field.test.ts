import { describe, expect, it } from "vitest";

import {
  toggleValue,
  toFieldMessages,
} from "@/components/form/form-multi-select-field.util";

const OPTIONS = ["a", "b", "c"].map((value) => ({ label: value, value }));

const toggle = (
  value: readonly string[],
  option: string,
  initialValue: unknown = [],
) => toggleValue({ options: OPTIONS, value, initialValue, option });

describe("toggleValue", () => {
  it("segue a ordem das opções, e não a dos cliques", () => {
    expect(toggle(["c"], "a")).toEqual(["a", "c"]);
  });

  it("marcar e desmarcar volta ao valor inicial, mesmo em outra ordem", () => {
    const initialValue = ["c", "a"];
    const added = toggle(initialValue, "b", initialValue);
    expect(added).toEqual(["a", "b", "c"]);
    expect(toggle(added, "b", initialValue)).toEqual(["c", "a"]);
  });

  it("não muda a lista recebida", () => {
    const value = Object.freeze(["b"]);
    expect(toggle(value, "b")).toEqual([]);
    expect(value).toEqual(["b"]);
  });

  it("opção repetida não repete o valor", () => {
    const options = [...OPTIONS, { label: "outro a", value: "a" }];
    expect(
      toggleValue({ options, value: ["b"], initialValue: [], option: "a" }),
    ).toEqual(["a", "b"]);
  });

  it("mantém valor que não está mais nas opções", () => {
    expect(toggle(["antigo", "b"], "a")).toEqual(["a", "b", "antigo"]);
  });
});

describe("toFieldMessages", () => {
  it("lê o erro do campo", () => {
    expect(toFieldMessages({ type: "min", message: "Escolha" })).toEqual([
      { message: "Escolha" },
    ]);
  });

  it("lê o erro que o zod põe na posição do item", () => {
    const error = [undefined, { type: "enum", message: "Inválido" }];
    expect(toFieldMessages(error)).toEqual([{ message: "Inválido" }]);
  });

  it.each([undefined, null, {}, { message: "" }])(
    "%j não tem mensagem",
    (error) => {
      expect(toFieldMessages(error)).toEqual([]);
    },
  );
});
