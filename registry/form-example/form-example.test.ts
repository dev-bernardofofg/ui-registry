import { describe, expect, it } from "vitest";

import { toCustomerSummary } from "@/components/form-example/form-example.mapper";
import { customerSchema } from "@/components/form-example/form-example.schema";

const INPUT = {
  name: " Ana Souza ",
  document: "111.444.777-35",
  phone: "(81) 90000-1234",
  contactChannel: "email",
};

describe("form-example", () => {
  it("valida e tira a máscara", () => {
    expect(customerSchema.parse(INPUT)).toEqual({
      name: "Ana Souza",
      document: "11144477735",
      phone: "81900001234",
      contactChannel: "email",
    });
  });

  it("recusa dígito a mais no documento", () => {
    const document = "11.144.477/7351";
    expect(customerSchema.safeParse({ ...INPUT, document }).success).toBe(
      false,
    );
  });

  it("formata de novo para exibir", () => {
    const rows = toCustomerSummary(customerSchema.parse(INPUT));
    expect(rows.map(({ value }) => value)).toEqual([
      "Ana Souza",
      "111.444.777-35",
      "(81) 90000-1234",
      "E-mail",
    ]);
  });
});
