import { zodResolver } from "@hookform/resolvers/zod";
import { createFormControl, type FieldErrors } from "react-hook-form";
import { describe, expect, expectTypeOf, it } from "vitest";
import { z } from "zod";

import {
  toErrorLines,
  toLineText,
} from "@/components/form/form-error-summary.util";
import type { FieldPattern } from "@/lib/field-pattern.interface";
import {
  compareFieldNames,
  findFieldPattern,
  isCoveredBy,
  normalizeFieldName,
  toPositions,
} from "@/lib/field-pattern.util";

const schema = z
  .object({
    message: z.string().min(1, "Escreva a mensagem"),
    type: z.string().min(1, "Escolha o tipo"),
    items: z
      .array(z.object({ name: z.string().min(1, "Informe o nome") }))
      .min(3, "Informe ao menos 3"),
  })
  .refine(() => false, { message: "Período inválido" });

const nestedSchema = z.object({
  name: z.string(),
  groups: z.array(z.object({ items: z.array(z.object({ sku: z.string() })) })),
});

async function submitInvalid(
  values: z.input<typeof schema>,
  formSchema: z.ZodType<unknown, z.input<typeof schema>> = schema,
) {
  let found: FieldErrors = {};
  const { control, handleSubmit } = createFormControl({
    resolver: zodResolver(formSchema),
    defaultValues: values,
  });
  for (const name of ["items.0.name", "message", "type"] as const) {
    control.register(name);
  }
  await handleSubmit(
    () => {},
    (errors) => {
      found = errors;
    },
  )();
  return found;
}

describe("nomes", () => {
  it("o tipo troca o número por *", () => {
    const values = nestedSchema.parse({ name: "", groups: [] });
    expect(Object.keys(values)).toEqual(["name", "groups"]);
    expectTypeOf<FieldPattern<typeof values>>().toEqualTypeOf<
      | "name"
      | "groups"
      | "groups.*"
      | "groups.*.items"
      | "groups.*.items.*"
      | "groups.*.items.*.sku"
    >();
  });

  it("casa linha com *, e não a lista nem o que sobra", () => {
    const patterns = ["name", "items.*.name"];
    expect(findFieldPattern(patterns, "items.12.name")).toBe("items.*.name");
    expect(findFieldPattern(patterns, "items")).toBeUndefined();
    expect(findFieldPattern(patterns, "items.0.name.first")).toBeUndefined();
    expect(findFieldPattern(patterns, "items.x.name")).toBeUndefined();
    expect(findFieldPattern(patterns, "")).toBeUndefined();
  });

  it("cobre o que está dentro e a lista por cima", () => {
    expect(isCoveredBy(["items"], "items.0.name")).toBe(true);
    expect(isCoveredBy(["items.*.name"], "items")).toBe(true);
    expect(isCoveredBy(["items.*.name"], "items.0.price")).toBe(false);
    expect(isCoveredBy(["items"], "itemsTotal")).toBe(false);
    expect(isCoveredBy(["items"], "")).toBe(false);
  });

  it("lê colchete e conta a partir de 1", () => {
    expect(normalizeFieldName("items[0].name")).toBe("items.0.name");
    expect(normalizeFieldName('["items"][0]["name"]')).toBe("items.0.name");
    expect(toPositions("groups.0.items.2.name")).toEqual([1, 3]);
  });

  it("ordena linha por linha, com 10 depois de 9", () => {
    const patterns = ["title", "items.*.name", "items.*.price", "notes"];
    const names = [
      "other",
      "notes",
      "items.10.name",
      "items.9.price",
      "items.9.name",
      "items",
      "title",
    ];
    names.sort((a, b) => compareFieldNames(patterns, a, b));
    expect(names).toEqual([
      "title",
      "items",
      "items.9.name",
      "items.9.price",
      "items.10.name",
      "notes",
      "other",
    ]);
  });
});

describe("erros do React Hook Form", () => {
  it("campo chamado message ou type não some, e a lista e as linhas aparecem", async () => {
    const errors = await submitInvalid({
      message: "",
      type: "",
      items: [{ name: "" }],
    });
    const lines = toErrorLines({
      errors,
      labels: {
        type: "Tipo",
        message: "Mensagem",
        items: "Itens",
        "items.*.name": (item: number | undefined) => `Nome do item ${item}`,
      },
    });
    expect(lines.map(toLineText)).toEqual([
      "Período inválido",
      "Tipo: Escolha o tipo",
      "Mensagem: Escreva a mensagem",
      "Itens: Informe ao menos 3",
      "Nome do item 1: Informe o nome",
    ]);
  });

  it("refine sem path é erro geral, e vem primeiro", async () => {
    const items = ["a", "b", "c"].map((name) => ({ name }));
    const errors = await submitInvalid({ message: "a", type: "b", items });
    expect(toErrorLines({ errors, labels: {} })).toEqual([
      { name: "", message: "Período inválido", label: "" },
    ]);
  });

  it("raiz com subchave, erro sem mensagem e campo sem nome na lista", () => {
    const { control, setError } = createFormControl({
      defaultValues: { email: "", phone: "" },
    });
    // O ref é um elemento da página, e entrar nele não teria fim.
    const element: Record<string, unknown> = { type: "tel", message: "x" };
    element.parent = element;
    control.register("phone").ref(element);
    setError("root", { message: "Falhou" });
    setError("root.server", { type: "500", message: "Fora" });
    setError("phone", { message: "Telefone inválido" });
    setError("email", { type: "manual" });
    const { errors } = control._formState;
    expect(
      toErrorLines({ errors, labels: { email: "E-mail" } }).map(toLineText),
    ).toEqual(["Falhou", "Fora", "E-mail", "Telefone inválido"]);
  });
});
