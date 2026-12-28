import { describe, expect, it } from "vitest";
import { z } from "zod";

import { parseSearch, patchSearch, toSearch } from "@/lib/url-state";
import { isHistoryReplaced, mergeSearch } from "@/lib/url-state.util";

const schema = z.object({
  q: z.string().default(""),
  page: z.number().int().min(1).default(1),
  late: z.boolean().default(false),
  paidOnly: z.boolean().default(true),
  status: z.array(z.enum(["paid", "late", "sent"])).default([]),
  ids: z.array(z.number()).default([7]),
  from: z.iso.date().optional(),
});
const DEFAULTS = {
  q: "",
  page: 1,
  late: false,
  paidOnly: true,
  status: [],
  ids: [7],
  from: undefined,
};

const parse = (search: string) =>
  parseSearch(schema, new URLSearchParams(search));

describe("parseSearch", () => {
  it("sem parâmetro, devolve os padrões", () => {
    expect(parse("")).toEqual(DEFAULTS);
  });

  it("lê texto, número, booleano, lista e data", () => {
    expect(
      parse(
        "q=ana&page=3&late=true&paidOnly=false&status=paid&status=late&ids=1&ids=2&from=2026-03-10",
      ),
    ).toEqual({
      q: "ana",
      page: 3,
      late: true,
      paidOnly: false,
      status: ["paid", "late"],
      ids: [1, 2],
      from: "2026-03-10",
    });
  });

  it("valor inválido vira o padrão, e os outros ficam", () => {
    expect(
      parse("page=abc&q=ana&late=talvez&from=2026-02-31&status=x&ids=x"),
    ).toEqual({ ...DEFAULTS, q: "ana" });
  });

  it.each(["", "0", "-1", "2.5", "1e5", "0x10", "Infinity", " 2"])(
    "página %j vira 1",
    (page) => {
      expect(parseSearch(schema, { page }).page).toBe(1);
    },
  );

  it("em lista, só o item inválido sai", () => {
    expect(parse("status=paid&status=x").status).toEqual(["paid"]);
  });

  it("texto que parece número ou booleano continua texto", () => {
    expect(parse("q=007").q).toBe("007");
    expect(parse("q=true").q).toBe("true");
    expect(parse("q=1").q).toBe("1");
  });

  it.each([
    ["false", false],
    ["0", false],
    ["true", true],
    ["1", true],
  ])("booleano %j é %j, também com coerce", (text, expected) => {
    const flags = z.object({
      plain: z.boolean().optional(),
      coerced: z.coerce.boolean().default(true),
      caught: z.boolean().default(true).catch(true),
    });
    expect(
      parseSearch(flags, { plain: text, coerced: text, caught: text }),
    ).toEqual({ plain: expected, coerced: expected, caught: expected });
  });

  it("aceita .catch() em qualquer posição", () => {
    const caught = z.object({
      page: z.number().int().min(1).default(1).catch(1),
      size: z.number().catch(10).default(20),
      tags: z.array(z.number().catch(0)).catch([]),
    });
    expect(
      parseSearch(caught, { page: "4", size: "30", tags: ["1", "2"] }),
    ).toEqual({ page: 4, size: 30, tags: [1, 2] });
    expect(parseSearch(caught, { page: "x" })).toEqual({
      page: 1,
      size: 20,
      tags: [],
    });
  });

  it.each<[string, z.ZodType]>([
    [
      "transform",
      z
        .number()
        .transform((size) => size * 2)
        .default(0),
    ],
    [
      "transform em lista",
      z
        .array(z.string())
        .transform((texts) => texts)
        .default([]),
    ],
    [
      "transform no item da lista",
      z.array(z.string().transform((text) => text)).default([]),
    ],
    [
      "transform em uma das opções",
      z
        .number()
        .or(z.string().transform((text) => text.length))
        .optional(),
    ],
    ["preprocess", z.preprocess((value) => value, z.string()).catch("")],
    ["pipe", z.string().pipe(z.email()).optional()],
    ["stringbool", z.stringbool().optional()],
  ])(
    "%s lança erro com o nome: mudaria o valor a cada gravação",
    (_name, x) => {
      const changed = z.object({ size: x });
      const message = /O campo "size" do schema da URL não pode/;
      expect(() => parseSearch(changed, {})).toThrow(message);
      expect(() => toSearch(changed, { size: 1 })).toThrow(message);
    },
  );

  it.each([
    ["objeto", z.object({ id: z.string() }).nullable().default(null)],
    ["lista de objetos", z.array(z.object({ id: z.string() })).default([])],
    ["objeto em uma das opções", z.string().or(z.object({})).optional()],
    ["record", z.record(z.string(), z.string()).default({})],
    ["tupla", z.tuple([z.string(), z.string()]).optional()],
  ])("%s lança erro com o nome: não cabe na URL", (_name, x) => {
    const nested = z.object({ sort: x });
    const message = /O campo "sort" do schema da URL é um objeto/;
    expect(() => parseSearch(nested, {})).toThrow(message);
    expect(() => toSearch(nested, { sort: null })).toThrow(message);
  });

  it("trim e minúsculas não são transform: continuam valendo", () => {
    const trimmed = z.object({
      q: z.string().trim().toLowerCase().default(""),
    });
    expect(parseSearch(trimmed, { q: " Ana " })).toEqual({ q: "ana" });
  });

  it("nullable com outro padrão lança erro: null voltaria como o padrão", () => {
    const status = z.enum(["open", "done"]).nullable();
    expect(() =>
      parseSearch(z.object({ status: status.default("open") }), {}),
    ).toThrow('O campo "status" do schema da URL aceita null');
    const empty = z.object({
      status: status.default(null),
      other: status.optional(),
    });
    expect(parseSearch(empty, {})).toEqual({ status: null, other: undefined });
    expect(toSearch(empty, { status: null, other: null })).toBe("");
  });

  it("aceita o objeto do Next.js e o do TanStack Router", () => {
    expect(
      parseSearch(schema, {
        q: 123,
        page: 2,
        late: true,
        status: ["paid"],
        ids: undefined,
        from: null,
      }),
    ).toEqual({ ...DEFAULTS, q: "123", page: 2, late: true, status: ["paid"] });
  });

  it("campo obrigatório sem padrão lança erro com o nome", () => {
    expect(() => parseSearch(z.object({ tab: z.string() }), {})).toThrow(
      'O campo "tab" do schema da URL precisa de .default() ou .optional().',
    );
  });
});

describe("toSearch", () => {
  it("tudo no padrão não deixa nada na URL", () => {
    expect(toSearch(schema, DEFAULTS)).toBe("");
  });

  it("escreve só o que mudou", () => {
    expect(
      toSearch(schema, {
        ...DEFAULTS,
        q: "ana & léo",
        page: 2,
        paidOnly: false,
        status: ["paid", "late"],
      }),
    ).toBe("?q=ana+%26+l%C3%A9o&page=2&paidOnly=false&status=paid&status=late");
  });

  it("preserva o parâmetro desconhecido, inclusive repetido", () => {
    const current = new URLSearchParams("utm=a&page=4&utm=b&q=ana");
    expect(toSearch(schema, { ...DEFAULTS, page: 2 }, current)).toBe(
      "?utm=a&utm=b&page=2",
    );
    expect(toSearch(schema, DEFAULTS, { utm: ["a", "b"], page: "4" })).toBe(
      "?utm=a&utm=b",
    );
    expect(current.toString()).toBe("utm=a&page=4&utm=b&q=ana");
  });

  it("campo opcional vazio sai da URL", () => {
    const optional = z.object({
      q: z.string().optional(),
      tags: z.array(z.string()).optional(),
    });
    expect(toSearch(optional, { q: "", tags: [] })).toBe("");
    expect(toSearch(optional, {})).toBe("");
  });

  it.each([
    DEFAULTS,
    { ...DEFAULTS, ids: [] },
    { ...DEFAULTS, late: true, paidOnly: false, ids: [1, 2.5, -3] },
    { ...DEFAULTS, q: "a=b&c", from: "2026-03-10", status: ["sent" as const] },
    { ...DEFAULTS, q: " 1 " },
  ])("ida e volta devolve %j", (values) => {
    expect(parse(toSearch(schema, values))).toEqual(values);
  });

  it.each([1e21, 1.5e-7, -2e30, 0.1 + 0.2, Number.MAX_SAFE_INTEGER])(
    "número %d vai e volta",
    (min) => {
      const ranged = z.object({ min: z.number().optional() });
      const search = toSearch(ranged, { min });
      expect(parseSearch(ranged, new URLSearchParams(search))).toEqual({ min });
    },
  );

  it("instante em Date vai e volta", () => {
    const dated = z.object({ since: z.coerce.date().optional() });
    const since = new Date("2026-03-10T12:30:15.250Z");
    const search = toSearch(dated, { since });
    expect(search).toBe("?since=2026-03-10T12%3A30%3A15.250Z");
    expect(parseSearch(dated, new URLSearchParams(search))).toEqual({ since });
  });
});

describe("mergeSearch", () => {
  const current = { q: "ana", page: 9, utm: "a" };

  it("filtro novo volta à página 1", () => {
    expect(mergeSearch(current, { q: "bia" })).toEqual({ q: "bia", utm: "a" });
    expect(mergeSearch(current, { pageSize: 50 })).toEqual({
      q: "ana",
      utm: "a",
      pageSize: 50,
    });
  });

  it("trocar a página mantém os filtros", () => {
    expect(mergeSearch(current, { page: 2 })).toEqual({ ...current, page: 2 });
  });
});

describe("patchSearch", () => {
  const current = new URLSearchParams("utm=a&page=9&q=ana&late=true");

  it("muda só o campo do patch, e volta à página 1", () => {
    expect(patchSearch(schema, { status: ["paid"] }, current)).toBe(
      "?utm=a&q=ana&late=true&status=paid",
    );
    expect(patchSearch(schema, { q: "" }, current)).toBe("?utm=a&late=true");
  });

  it("patch com page fica nela", () => {
    expect(patchSearch(schema, { page: 10 }, current)).toBe(
      "?utm=a&q=ana&page=10&late=true",
    );
  });
});

it("só patch com page cria registro no histórico", () => {
  expect(isHistoryReplaced({ page: 2 })).toBe(false);
  expect(isHistoryReplaced({ q: "ana" })).toBe(true);
  expect(isHistoryReplaced({ pageSize: 50 })).toBe(true);
});
