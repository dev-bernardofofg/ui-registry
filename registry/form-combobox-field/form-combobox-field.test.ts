import { describe, expect, it } from "vitest";

import {
  filterOptions,
  findOption,
  rememberOptions,
} from "@/components/form/form-combobox-field.util";

const OPTIONS = [
  { label: "São Paulo", value: "x-1" },
  { label: "São Luís", value: "x-2" },
  { label: "Recife", value: "sao" },
];

const search = (text: string) =>
  filterOptions(OPTIONS, text).map(({ label }) => label);

describe("filterOptions", () => {
  it.each(["sao", "SÃO", " são ", "sa\u0303o"])(
    "%j ignora acento e caixa",
    (text) => {
      expect(search(text)).toEqual(["São Paulo", "São Luís"]);
    },
  );

  it("aceita as palavras em qualquer ordem", () => {
    expect(search("paulo sao")).toEqual(["São Paulo"]);
  });

  it("procura no rótulo, e não no value", () => {
    expect(search("x-1")).toEqual([]);
  });

  it("vazio devolve tudo", () => {
    expect(search("  ")).toHaveLength(OPTIONS.length);
  });
});

describe("rememberOptions", () => {
  const known = [{ label: "Recife", value: "1" }];

  it("devolve a mesma lista quando não há nada novo", () => {
    expect(rememberOptions(known, [{ label: "Recife", value: "1" }])).toBe(
      known,
    );
    expect(rememberOptions(known, [])).toBe(known);
  });

  // Sem isto, o ajuste durante o render nunca termina: "Too many re-renders".
  it("com value repetido, fica com a primeira opção e estabiliza", () => {
    const repeated = [
      { label: "Recife", value: "1" },
      { label: "Recife (PE)", value: "1" },
    ];
    const next = rememberOptions([], repeated);
    expect(next).toEqual([{ label: "Recife", value: "1" }]);
    expect(rememberOptions(next, repeated)).toBe(next);
  });

  it("acrescenta o novo e troca o rótulo que mudou", () => {
    const next = rememberOptions(known, [
      { label: "Recife (PE)", value: "1" },
      { label: "Natal", value: "2" },
    ]);
    expect(findOption(next, "1")?.label).toBe("Recife (PE)");
    expect(findOption(next, "2")?.label).toBe("Natal");
    expect(next).toHaveLength(2);
  });
});
