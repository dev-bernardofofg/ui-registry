import {
  type MutationOptions,
  QueryClient,
  QueryObserver,
} from "@tanstack/react-query";
import { describe, expect, expectTypeOf, it, vi } from "vitest";
import { z } from "zod";

import { createResource } from "@/lib/crud-resource";

const itemSchema = z.object({ id: z.number(), name: z.string() });
const ANA = { id: 1, name: "Ana" };

function setup() {
  const api = {
    list: vi.fn(async (): Promise<unknown> => [ANA]),
    detail: vi.fn(async (): Promise<unknown> => ANA),
    create: vi.fn(async (): Promise<unknown> => ANA),
    update: vi.fn(async (): Promise<unknown> => ({ id: 1, name: "Bia" })),
    remove: vi.fn(async (): Promise<unknown> => undefined),
  };
  const clients = createResource({
    name: "clients",
    schemas: {
      item: itemSchema,
      list: z.array(itemSchema),
      filters: z.object({ status: z.string().optional() }),
      create: z.object({ name: z.string(), cents: z.number() }),
      update: z.object({ name: z.string() }),
    },
    api,
  });
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return { api, clients, client };
}

const run = <TData, TVariables>(
  client: QueryClient,
  options: MutationOptions<TData, Error, TVariables>,
  variables: TVariables,
) => client.getMutationCache().build(client, options).execute(variables);

const isStale = (client: QueryClient, queryKey: readonly unknown[]) =>
  client.getQueryState(queryKey)?.isInvalidated;

describe("chaves", () => {
  it("o filtro faz parte da chave", async () => {
    const { api, client, clients } = setup();
    await client.fetchQuery(clients.list({ status: "active" }));
    await client.fetchQuery(clients.list({ status: "blocked" }));
    expect(api.list.mock.calls).toMatchObject([
      [{ filters: { status: "active" }, signal: expect.any(AbortSignal) }],
      [{ filters: { status: "blocked" } }],
    ]);
  });

  it("undefined não cria outra lista, e id em texto é o mesmo registro", () => {
    const { client, clients } = setup();
    client.setQueryData(clients.keys.list({}), [ANA]);
    expect(
      client.getQueryData(clients.keys.list({ status: undefined })),
    ).toEqual([ANA]);
    expect(clients.keys.detail(1)).toEqual(clients.keys.detail("1"));
  });
});

describe("resposta", () => {
  it("fora do schema é erro, e não dado", async () => {
    const { api, client, clients } = setup();
    api.detail.mockResolvedValue({ id: "1" });
    await expect(client.fetchQuery(clients.detail(1))).rejects.toThrow(
      z.ZodError,
    );
  });

  it("os tipos vêm dos schemas", async () => {
    const { client, clients } = setup();
    const list = await client.fetchQuery(clients.list({}));
    expectTypeOf(list).toEqualTypeOf<z.output<typeof itemSchema>[]>();
    const cached = client.getQueryData(clients.detail(1).queryKey);
    expectTypeOf(cached).toEqualTypeOf<
      z.output<typeof itemSchema> | undefined
    >();
    // @ts-expect-error filtro que não existe
    clients.list({ stauts: "active" });
    // @ts-expect-error falta cents
    void run(client, clients.create(), { name: "Ana" });
  });
});

describe("escrita", () => {
  it("criar invalida as listas, e não o resto", async () => {
    const { api, client, clients } = setup();
    client.setQueryData(clients.keys.list({}), []);
    client.setQueryData(clients.keys.list({ status: "active" }), []);
    client.setQueryData(clients.detail(9).queryKey, ANA);
    client.setQueryData(["orders", "list"], []);

    const data = { name: "Ana", cents: 1050 };
    // O schema não roda de novo: o valor chega como a tela mandou.
    expect(await run(client, clients.create(), data)).toEqual(ANA);
    expect(api.create).toHaveBeenCalledWith(data);
    expect(isStale(client, clients.keys.list({}))).toBe(true);
    expect(isStale(client, clients.keys.list({ status: "active" }))).toBe(true);
    expect(isStale(client, clients.keys.detail(9))).toBe(false);
    expect(isStale(client, ["orders", "list"])).toBe(false);
  });

  it("onSuccess da tela não desliga a invalidação", async () => {
    const { client, clients } = setup();
    client.setQueryData(clients.keys.list({}), []);
    const onSuccess = vi.fn();
    const data = { name: "Ana", cents: 1 };
    await run(client, { ...clients.create(), onSuccess }, data);
    expect(onSuccess).toHaveBeenCalledTimes(1);
    expect(isStale(client, clients.keys.list({}))).toBe(true);
  });

  it("falha não invalida nada", async () => {
    const { api, client, clients } = setup();
    client.setQueryData(clients.keys.list({}), []);
    api.remove.mockRejectedValue(new Error("409"));
    await expect(run(client, clients.remove(), 1)).rejects.toThrow("409");
    expect(isStale(client, clients.keys.list({}))).toBe(false);
  });

  it("a API gravou e respondeu fora do schema: é erro, mas a lista atualiza", async () => {
    const { api, client, clients } = setup();
    const listKey = clients.keys.list({});
    api.create.mockResolvedValue({ ok: true });
    client.setQueryData(listKey, []);
    const data = { name: "Ana", cents: 1 };
    await expect(run(client, clients.create(), data)).rejects.toThrow(
      z.ZodError,
    );
    expect(isStale(client, listKey)).toBe(true);

    api.update.mockResolvedValue(undefined);
    client.setQueryData(listKey, []);
    client.setQueryData(clients.detail(1).queryKey, ANA);
    const input = { id: 1, data: { name: "Bia" } };
    await expect(run(client, clients.update(), input)).rejects.toThrow(
      z.ZodError,
    );
    expect(isStale(client, listKey)).toBe(true);
    expect(isStale(client, clients.keys.detail(1))).toBe(true);
  });

  it("duas edições: a resposta atrasada da primeira não volta por cima", async () => {
    const { api, client, clients } = setup();
    const answers: ((item: unknown) => void)[] = [];
    api.update.mockImplementation(
      () =>
        new Promise((resolve) => {
          answers.push(resolve);
        }),
    );
    const { queryKey } = clients.detail(1);
    const edit = (name: string) =>
      run(client, clients.update(), { id: 1, data: { name } });
    const first = edit("v1");
    const second = edit("v2");
    const other = run(client, clients.update(), {
      id: 2,
      data: { name: "outro" },
    });
    await vi.waitFor(() => expect(answers).toHaveLength(3));

    answers[1]?.({ id: 1, name: "v2" });
    await second;
    expect(client.getQueryData(queryKey)).toEqual({ id: 1, name: "v2" });
    answers[0]?.({ id: 1, name: "v1" });
    await first;
    expect(client.getQueryData(queryKey)).toEqual({ id: 1, name: "v2" });
    // Edição de outro registro não conta.
    answers[2]?.({ id: 2, name: "outro" });
    await other;
    expect(client.getQueryData(clients.detail(2).queryKey)).toEqual({
      id: 2,
      name: "outro",
    });
  });

  it("a edição seguinte falhou: vale a resposta da primeira", async () => {
    const { api, client, clients } = setup();
    let answerFirst: (item: unknown) => void = () => {};
    api.update
      .mockReturnValueOnce(
        new Promise((resolve) => {
          answerFirst = resolve;
        }),
      )
      .mockRejectedValueOnce(new Error("409"));
    const first = run(client, clients.update(), {
      id: 1,
      data: { name: "v1" },
    });
    const second = run(client, clients.update(), {
      id: 1,
      data: { name: "v2" },
    });
    await expect(second).rejects.toThrow("409");
    answerFirst({ id: 1, name: "v1" });
    await first;
    expect(client.getQueryData(clients.detail(1).queryKey)).toEqual({
      id: 1,
      name: "v1",
    });
  });

  it("editar troca o detalhe, e a busca antiga não volta por cima", async () => {
    const { api, client, clients } = setup();
    client.setQueryData(clients.keys.list({}), [ANA]);
    client.setQueryData(clients.detail("1").queryKey, ANA);
    let answerOldRequest: (item: unknown) => void = () => {};
    api.detail.mockReturnValueOnce(
      new Promise((resolve) => {
        answerOldRequest = resolve;
      }),
    );
    const oldRequest = client.refetchQueries({
      queryKey: clients.keys.detail(1),
      type: "all",
    });

    await run(client, clients.update(), { id: 1, data: { name: "Bia" } });
    answerOldRequest(ANA);
    await oldRequest;
    expect(client.getQueryData(clients.detail(1).queryKey)).toEqual({
      id: 1,
      name: "Bia",
    });
    expect(isStale(client, clients.keys.list({}))).toBe(true);
  });

  it("apagado e remontado na hora: só sai quando ninguém mais usa", async () => {
    const { client, clients } = setup();
    client.setQueryData(clients.detail(1).queryKey, ANA);
    const observer = new QueryObserver(client, clients.detail(1));
    const closeFirst = observer.subscribe(() => {});
    await run(client, clients.remove(), 1);
    // O modo estrito do React desmonta e monta de novo em seguida.
    closeFirst();
    const closeSecond = observer.subscribe(() => {});
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(client.getQueryState(clients.keys.detail(1))).toBeDefined();
    closeSecond();
    await vi.waitFor(() =>
      expect(client.getQueryState(clients.keys.detail(1))).toBeUndefined(),
    );
  });

  it("apagar tira o detalhe do cache, sem buscar o que está na tela", async () => {
    const { api, client, clients } = setup();
    client.setQueryData(clients.detail(1).queryKey, ANA);
    client.setQueryData(clients.detail(2).queryKey, { id: 2, name: "Bia" });
    const observer = new QueryObserver(client, clients.detail(2));
    const unsubscribe = observer.subscribe(() => {});
    api.detail.mockClear();

    await run(client, clients.remove(), 1);
    await run(client, clients.remove(), 2);
    expect(client.getQueryState(clients.keys.detail(1))).toBeUndefined();
    expect(client.getQueryState(clients.keys.detail(2))).toBeDefined();
    expect(api.detail).not.toHaveBeenCalled();

    // Fechou a tela: ao voltar, o registro apagado não pode aparecer como válido.
    unsubscribe();
    await vi.waitFor(() =>
      expect(client.getQueryState(clients.keys.detail(2))).toBeUndefined(),
    );
  });
});
