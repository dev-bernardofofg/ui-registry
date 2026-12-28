import { describe, expect, it } from "vitest";

import {
  addMissingOptions,
  toggleOption,
  toFieldMessages,
} from "@/components/form/form-checkbox-group-field.util";

const OPTIONS = ["a", "b", "c"].map((value) => ({ label: value, value }));

const toggle = (
  value: readonly string[],
  option: string,
  initialValue: unknown = [],
) =>
  toggleOption({
    options: OPTIONS,
    value,
    initialValue,
    option,
    isChecked: !value.includes(option),
  });

describe("toggleOption", () => {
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
});

describe("addMissingOptions", () => {
  const toValues = (value: readonly string[], initialValue: unknown) =>
    addMissingOptions({ options: OPTIONS, value, initialValue }).map(
      (option) => option.value,
    );

  it("mostra uma vez o valor que não está mais nas opções", () => {
    expect(toValues(["antigo", "b", "antigo"], ["antigo"])).toEqual([
      "a",
      "b",
      "c",
      "antigo",
    ]);
  });

  it("o inicial fica na tela mesmo desmarcado, e o outro sai", () => {
    expect(toValues([], ["antigo"])).toEqual(["a", "b", "c", "antigo"]);
    expect(toValues([], [])).toEqual(["a", "b", "c"]);
  });

  it.each([undefined, null, "a", [null, 1]])("aceita inicial %j", (initial) => {
    expect(toValues(["b"], initial)).toEqual(["a", "b", "c"]);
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
