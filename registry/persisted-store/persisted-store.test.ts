import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { createPersistedStore } from "./persisted-store";

const KEY = "app:orders-view";
const schema = z.object({
  density: z.enum(["comfortable", "compact"]),
  pageSize: z.number().int().positive(),
  hidden: z.array(z.string()),
  status: z.string().optional(),
});
const defaults: z.infer<typeof schema> = {
  density: "comfortable",
  pageSize: 10,
  hidden: ["phone"],
};

let entries: Map<string, string>;
let isFull: boolean;
let page: EventTarget;

const onSaveError = vi.fn();
const createStore = () =>
  createPersistedStore({
    name: KEY,
    version: 2,
    schema,
    defaults,
    onSaveError,
  });
const save = (version: number, value: unknown) =>
  entries.set(KEY, JSON.stringify({ version, value }));
const readSaved = () => JSON.parse(String(entries.get(KEY)));

function changeInOtherTab(value: unknown) {
  save(2, value);
  page.dispatchEvent(Object.assign(new Event("storage"), { key: KEY }));
}

beforeEach(() => {
  entries = new Map();
  isFull = false;
  onSaveError.mockReset();
  page = new EventTarget();
  Object.assign(page, {
    localStorage: {
      getItem: (key: string) => {
        const text = entries.get(key);
        return text === undefined ? null : text;
      },
      setItem: (key: string, text: string) => {
        if (isFull) throw new Error("QuotaExceededError");
        entries.set(key, text);
      },
      removeItem: (key: string) => entries.delete(key),
    },
  });
  vi.stubGlobal("window", page);
});

afterEach(() => vi.unstubAllGlobals());

describe("leitura", () => {
  it("começa no padrão, e só abrir a tela não grava nada", () => {
    expect(createStore().getState()).toEqual(defaults);
    expect(entries.size).toBe(0);
  });

  it("o estado inicial, usado no primeiro HTML, é o padrão mesmo com valor guardado", () => {
    save(2, { ...defaults, pageSize: 50 });
    const store = createStore();
    expect(store.getInitialState()).toBe(defaults);
    expect(store.getState().pageSize).toBe(50);
  });

  it("no servidor, sem window, usa o padrão", () => {
    vi.stubGlobal("window", undefined);
    expect(createStore().getState()).toBe(defaults);
  });

  it.each([1, 2])(
    "versão %i sem o campo novo: ele nasce com o padrão, e o resto fica",
    (version) => {
      save(version, { density: "compact", pageSize: 50 });
      expect(createStore().getState()).toEqual({
        density: "compact",
        pageSize: 50,
        hidden: ["phone"],
      });
    },
  );

  it("campo inválido volta ao padrão sem levar os outros, e campo que saiu do código some", () => {
    save(2, { density: "x", pageSize: 50, hidden: null, old: 1 });
    expect(createStore().getState()).toEqual({ ...defaults, pageSize: 50 });
  });

  it.each([
    ["JSON cortado", '{"version":2,"value":{"den'],
    ["lista", '{"version":2,"value":[1]}'],
    ["versão mais nova", '{"version":3,"value":{"pageSize":50}}'],
  ])("%s vira o padrão", (_case, text) => {
    entries.set(KEY, text);
    expect(createStore().getState()).toEqual(defaults);
  });

  it("regra entre campos que falha volta tudo ao padrão", () => {
    save(1, { min: 9, max: 5 });
    const range = createPersistedStore({
      name: KEY,
      version: 1,
      schema: z
        .object({ min: z.number(), max: z.number() })
        .refine(({ min, max }) => min <= max),
      defaults: { min: 0, max: 10 },
    });
    expect(range.getState()).toEqual({ min: 0, max: 10 });
  });
});

describe("migração", () => {
  const createMigrated = (migrate: (value: unknown) => unknown) =>
    createPersistedStore({ name: KEY, version: 2, schema, defaults, migrate });

  it("converte, e o que ela não devolve nasce com o padrão", () => {
    save(1, { size: 50 });
    const store = createMigrated((value) => ({ pageSize: Object(value).size }));
    expect(store.getState()).toEqual({ ...defaults, pageSize: 50 });
  });

  it("aproveita o que o persist do Zustand gravou", () => {
    entries.set(KEY, '{"state":{"pageSize":50},"version":0}');
    const store = createMigrated((value) => Object(value).state);
    expect(store.getState()).toEqual({ ...defaults, pageSize: 50 });
  });

  it("migração que lança erro vira o padrão", () => {
    save(1, { pageSize: 50 });
    const store = createMigrated(() => {
      throw new Error("formato inesperado");
    });
    expect(store.getState()).toEqual(defaults);
  });
});

describe("gravação", () => {
  it("grava a mudança com a versão, e a próxima visita lê", () => {
    createStore().setState({ pageSize: 50 });
    expect(readSaved()).toEqual({
      version: 2,
      value: { ...defaults, pageSize: 50 },
    });
    expect(createStore().getState().pageSize).toBe(50);
  });

  it("voltar ao padrão também é gravado", () => {
    const store = createStore();
    store.setState({ pageSize: 50 });
    store.setState(store.getInitialState(), true);
    expect(createStore().getState()).toEqual(defaults);
  });

  it("com a cota cheia, a mudança vale na página e o projeto é avisado", async () => {
    const store = createStore();
    isFull = true;
    store.setState({ pageSize: 50 });
    await Promise.resolve();
    expect(store.getState().pageSize).toBe(50);
    expect(onSaveError).toHaveBeenCalledTimes(1);
  });

  it("valor que não voltaria igual não é gravado, e o projeto é avisado", async () => {
    const store = createStore();
    store.setState({ pageSize: 50 });
    store.setState({ pageSize: Number.NaN });
    await Promise.resolve();
    expect(readSaved().value.pageSize).toBe(50);
    expect(onSaveError).toHaveBeenCalledTimes(1);
  });

  it("undefined em campo com padrão não é gravado: ao ler, viraria o padrão", async () => {
    const store = createPersistedStore({
      name: KEY,
      version: 2,
      schema,
      defaults: { ...defaults, status: "paid" },
      onSaveError,
    });
    store.setState({ status: undefined });
    await Promise.resolve();
    expect(entries.size).toBe(0);
    expect(onSaveError).toHaveBeenCalledTimes(1);
  });
});

describe("outra aba", () => {
  it("acompanha a mudança sem gravar de volta", () => {
    const store = createStore();
    const listener = vi.fn();
    store.subscribe(listener);
    changeInOtherTab({ pageSize: 70 });
    expect(store.getState().pageSize).toBe(70);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(readSaved().value).toEqual({ pageSize: 70 });
  });

  it("mudança feita por um ouvinte durante o aviso é gravada", () => {
    const store = createStore();
    store.subscribe(({ pageSize }) => {
      if (pageSize === 70) store.setState({ pageSize: 80 });
    });
    changeInOtherTab({ pageSize: 70 });
    expect(readSaved().value.pageSize).toBe(80);
  });
});
