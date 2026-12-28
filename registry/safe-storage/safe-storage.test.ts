import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { createSafeStorage } from "./safe-storage";

const KEY = "app:filters";
const schema = z.object({
  sort: z.enum(["name", "date"]),
  pageSize: z.number(),
});
const fallback: z.infer<typeof schema> = { sort: "name", pageSize: 10 };
const saved: z.infer<typeof schema> = { sort: "date", pageSize: 50 };

let entries: Map<string, string>;
let isBlocked: boolean;
let page: EventTarget;

const createStorage = () =>
  createSafeStorage({ key: KEY, version: 2, schema, fallback });

function changeInOtherTab(key: string | null, text?: string) {
  if (key && text !== undefined) entries.set(key, text);
  else entries.clear();
  page.dispatchEvent(Object.assign(new Event("storage"), { key }));
}

beforeEach(() => {
  entries = new Map();
  isBlocked = false;
  page = new EventTarget();
  const guard = () => {
    if (isBlocked) throw new Error("QuotaExceededError");
  };
  Object.assign(page, {
    localStorage: {
      getItem: (key: string) => {
        const text = entries.get(key);
        return text === undefined ? null : text;
      },
      setItem: (key: string, text: string) => {
        guard();
        entries.set(key, text);
      },
      removeItem: (key: string) => {
        guard();
        entries.delete(key);
      },
    },
  });
  vi.stubGlobal("window", page);
});

afterEach(() => vi.unstubAllGlobals());

describe("leitura", () => {
  it("devolve o fallback quando não há nada", () => {
    expect(createStorage().get()).toBe(fallback);
  });

  it.each([
    ["JSON cortado", '{"version":2,"value":{"sort"'],
    ["texto solto", "undefined"],
    ["null", "null"],
    ["formato que o schema recusa", '{"version":2,"value":{"sort":"x"}}'],
    ["versão antiga sem migrate", '{"version":1,"value":{"sort":"date"}}'],
  ])("%s vira o fallback", (_case, text) => {
    entries.set(KEY, text);
    expect(createStorage().get()).toBe(fallback);
  });

  it("no servidor, sem window, devolve o fallback", () => {
    vi.stubGlobal("window", undefined);
    expect(createStorage().get()).toBe(fallback);
  });

  it("armazenamento que lança erro ao ser lido vira o fallback", () => {
    Object.defineProperty(page, "localStorage", {
      get: () => {
        throw new Error("SecurityError");
      },
    });
    expect(createStorage().get()).toBe(fallback);
  });

  it("repete a mesma referência enquanto o texto não muda", () => {
    const storage = createStorage();
    storage.set(saved);
    expect(storage.get()).toEqual(saved);
    expect(storage.get()).toBe(storage.get());
  });
});

describe("migração", () => {
  const migrate = vi.fn((value: unknown, version: number) => {
    if (version === 0) return { sort: value, pageSize: 10 };
    return { ...Object(value), pageSize: 20 };
  });
  const createMigrated = () =>
    createSafeStorage({ key: KEY, version: 2, schema, fallback, migrate });

  it("converte a versão antiga e o valor sem versão", () => {
    entries.set(KEY, '{"version":1,"value":{"sort":"date"}}');
    expect(createMigrated().get()).toEqual({ sort: "date", pageSize: 20 });
    entries.set(KEY, '"date"');
    expect(createMigrated().get()).toEqual({ sort: "date", pageSize: 10 });
  });

  it("não migra versão mais nova que a do código", () => {
    migrate.mockClear();
    entries.set(KEY, '{"version":3,"value":{"sort":"date","pageSize":1}}');
    expect(createMigrated().get()).toBe(fallback);
    expect(migrate).not.toHaveBeenCalled();
  });

  it("migrate que lança erro vira o fallback", () => {
    migrate.mockImplementationOnce(() => {
      throw new Error("formato inesperado");
    });
    entries.set(KEY, '{"version":1,"value":null}');
    expect(createMigrated().get()).toBe(fallback);
  });
});

describe("gravação", () => {
  it("grava com a versão e apaga", () => {
    const storage = createStorage();
    expect(storage.set(saved)).toBe(true);
    expect(JSON.parse(String(entries.get(KEY)))).toEqual({
      version: 2,
      value: saved,
    });
    storage.remove();
    expect(entries.has(KEY)).toBe(false);
    expect(storage.get()).toBe(fallback);
  });

  it("recusa valor que o schema não aceita", () => {
    const storage = createStorage();
    expect(storage.set({ sort: "date", pageSize: Number.NaN })).toBe(false);
    expect(storage.get()).toBe(fallback);
  });

  it("não apaga dado de versão mais nova, e a escolha vale nesta página", () => {
    const newer = '{"version":3,"value":{"sort":"date","pageSize":1}}';
    entries.set(KEY, newer);
    const storage = createStorage();
    expect(storage.set(saved)).toBe(false);
    expect(entries.get(KEY)).toBe(newer);
    expect(storage.get()).toEqual(saved);
  });

  it("valor que não volta igual do JSON não é gravado, e set avisa", () => {
    const dates = createSafeStorage({
      key: KEY,
      version: 1,
      schema: z.object({ day: z.date() }),
      fallback: { day: new Date(0) },
    });
    expect(dates.set({ day: new Date(1) })).toBe(false);

    const optional = createSafeStorage<string | undefined>({
      key: KEY,
      version: 1,
      schema: z.string().optional(),
      fallback: "padrão",
    });
    expect(optional.set(undefined)).toBe(false);

    const big = createSafeStorage({
      key: KEY,
      version: 1,
      schema: z.bigint(),
      fallback: BigInt(0),
    });
    expect(big.set(BigInt(1))).toBe(false);
    expect(entries.has(KEY)).toBe(false);
  });

  it("com a cota cheia, avisa e mantém o valor nesta página", () => {
    const storage = createStorage();
    isBlocked = true;
    expect(storage.set(saved)).toBe(false);
    expect(storage.get()).toEqual(saved);
    storage.remove();
    expect(storage.get()).toBe(fallback);
  });
});

describe("avisos", () => {
  it("avisa a cada gravação e quando outra aba muda ou limpa", () => {
    const storage = createStorage();
    const listener = vi.fn();
    const unsubscribe = storage.subscribe(listener);
    storage.set(saved);
    expect(listener).toHaveBeenCalledTimes(1);

    changeInOtherTab(KEY, JSON.stringify({ version: 2, value: fallback }));
    expect(listener).toHaveBeenCalledTimes(2);
    expect(storage.get()).toEqual(fallback);

    changeInOtherTab("outra-chave", "1");
    expect(listener).toHaveBeenCalledTimes(2);

    changeInOtherTab(null);
    expect(listener).toHaveBeenCalledTimes(3);

    unsubscribe();
    storage.set(saved);
    changeInOtherTab(null);
    expect(listener).toHaveBeenCalledTimes(3);
  });
});
