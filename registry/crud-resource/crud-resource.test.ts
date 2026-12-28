import {
  type MutationOptions,
  QueryClient,
  QueryObserver,
} from "@tanstack/react-query";
import { describe, expect, expectTypeOf, it, vi } from "vitest";
import { z } from "zod";

import { toApiError } from "@/lib/api-client.error";
import { createResource } from "@/lib/crud-resource";
import { GONE_MESSAGE } from "@/lib/crud-resource.constant";
import { ResourceGoneError } from "@/lib/crud-resource.error";
import {
  isGoneError,
  isNotFoundError,
  patchList,
} from "@/lib/crud-resource.util";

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

// A lista está na tela, e a API não responde a ela.
async function setupStuckList() {
  const context = setup();
  const { api, client, clients } = context;
  const observer = new QueryObserver(client, clients.list({}));
  const close = observer.subscribe(() => {});
  await vi.waitFor(() =>
    expect(observer.getCurrentResult().data).toBeDefined(),
  );
  api.list.mockClear();
  api.list.mockReturnValue(new Promise(() => {}));
  return { ...context, observer, close };
}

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

describe("lista depois de gravar", () => {
  it("criar, editar e apagar terminam sem esperar a lista, que é buscada", async () => {
    const { api, client, clients, close } = await setupStuckList();
    await run(client, clients.create(), { name: "Ana", cents: 1 });
    expect(api.list).toHaveBeenCalledTimes(1);
    await run(client, clients.update(), { id: 1, data: { name: "Bia" } });
    expect(api.list).toHaveBeenCalledTimes(2);
    await run(client, clients.remove(), 1);
    expect(api.list).toHaveBeenCalledTimes(3);
    close();
  });

  it("lista fora do ar não vira erro de gravação, e a tela sabe que ela falhou", async () => {
    const { api, client, clients, observer, close } = await setupStuckList();
    api.list.mockRejectedValue(new Error("503"));
    await expect(run(client, clients.remove(), 1)).resolves.toBeUndefined();
    await vi.waitFor(() =>
      expect(observer.getCurrentResult()).toMatchObject({
        isError: true,
        data: [ANA],
      }),
    );
    close();
  });
});

describe("linha da lista antes de a lista chegar", () => {
  it("editar põe o registro salvo na linha, sem esperar a lista", async () => {
    const { api, client, clients, observer, close } = await setupStuckList();
    const other = { id: 2, name: "Caio" };
    client.setQueryData(clients.keys.list({ status: "active" }), [other]);
    client.setQueryData(clients.keys.list({}), [ANA, other]);
    await run(client, clients.update(), { id: "1", data: { name: "Bia" } });
    expect(observer.getCurrentResult().data).toEqual([
      { id: 1, name: "Bia" },
      other,
    ]);
    expect(
      client.getQueryData(clients.keys.list({ status: "active" })),
    ).toEqual([other]);
    expect(api.list).toHaveBeenCalled();
    close();
  });

  it("linha de outro formato fica como está, e a lista é buscada", async () => {
    const { api, client } = setup();
    const rowSchema = z.object({ id: z.number(), name: z.array(z.string()) });
    const orders = createResource({
      name: "orders",
      schemas: {
        item: itemSchema,
        list: z.array(rowSchema),
        filters: z.object({}),
        create: z.object({}),
        update: z.object({ name: z.string() }),
      },
      api,
    });
    const rows = [{ id: 1, name: ["Ana"] }];
    client.setQueryData(orders.keys.list({}), rows);
    await run(client, orders.update(), { id: 1, data: { name: "Bia" } });
    expect(client.getQueryData(orders.keys.list({}))).toEqual(rows);
    expect(isStale(client, orders.keys.list({}))).toBe(true);
  });

  it("patchList acha a linha na lista solta ou dentro do objeto", () => {
    const input = { id: 1, changes: {}, item: { id: 1, name: "Bia" } };
    const row = { id: 1, name: "Ana", total: 3 };
    const patched = { id: 1, name: "Bia", total: 3 };
    expect(patchList([row], input)).toEqual([patched]);
    expect(patchList({ items: [row], total: 1 }, input)).toEqual({
      items: [patched],
      total: 1,
    });
    // Sem a linha, ou com duas listas: o id 1 pode ser de outra coisa.
    expect(patchList([{ id: 2 }], input)).toBeUndefined();
    expect(patchList({ items: [row], tags: [] }, input)).toBeUndefined();
    expect(patchList(undefined, input)).toBeUndefined();
  });

  it("opcional preenchido entra na linha, e o esvaziado sai", () => {
    const filled = { id: 1, phone: "81" };
    const empty = { id: 1 };
    expect(
      patchList([empty], { id: 1, changes: { phone: "81" }, item: filled }),
    ).toEqual([filled]);
    expect(
      patchList([filled], { id: 1, changes: { phone: "" }, item: empty }),
    ).toEqual([empty]);
  });

  it("campo preenchido que a API não devolveu não some da linha: a lista responde", () => {
    const row = { id: 1, name: "Ana", email: "ana@example.com" };
    const input = {
      id: 1,
      changes: { name: "Bia", email: "bia@example.com" },
      item: { id: 1, name: "Bia" },
    };
    expect(patchList([row], input)).toBeUndefined();
    expect(patchList({ items: [row] }, input)).toBeUndefined();
    // O que a linha não mostra, como a senha, não impede.
    const changes = { name: "Bia", password: "segredo" };
    expect(patchList([row], { ...input, changes })).toEqual([
      { ...row, name: "Bia" },
    ]);
  });

  it("resposta com o id de outro registro não entra na lista", () => {
    const rows = [
      { id: 1, name: "Ana" },
      { id: 2, name: "Caio" },
    ];
    const input = { id: 1, changes: {}, item: { id: 2, name: "Bia" } };
    expect(patchList(rows, input)).toBeUndefined();
  });
});

describe("gravar com a primeira busca em voo", () => {
  it("a lista é buscada de novo, e quem esperava a primeira recebe a nova", async () => {
    const { api, client, clients } = setup();
    const created = { id: 2, name: "Bia" };
    let answerOld: (rows: unknown) => void = () => {};
    api.list
      .mockReturnValueOnce(
        new Promise((resolve) => {
          answerOld = resolve;
        }),
      )
      .mockResolvedValue([ANA, created]);
    const observer = new QueryObserver(client, clients.list({}));
    const close = observer.subscribe(() => {});
    // Como o loader de uma rota: sem tela ligada à consulta.
    const loader = client.fetchQuery(clients.list({}));
    api.create.mockResolvedValue(created);
    await run(client, clients.create(), { name: "Bia", cents: 1 });
    answerOld([ANA]);
    await expect(loader).resolves.toEqual([ANA, created]);
    expect(api.list).toHaveBeenCalledTimes(2);
    expect(observer.getCurrentResult().data).toEqual([ANA, created]);
    close();
  });
});

describe("ler para editar", () => {
  it("vai à API mesmo com o detalhe no cache, e devolve o de agora", async () => {
    const { api, client, clients } = setup();
    client.setQueryData(clients.detail(1).queryKey, { id: 1, name: "Antiga" });
    await expect(run(client, clients.read(), 1)).resolves.toEqual(ANA);
    expect(api.detail).toHaveBeenCalledWith({
      id: 1,
      signal: expect.any(AbortSignal),
    });
  });

  it("registro que sumiu diz o motivo e busca a lista", async () => {
    const { api, client, clients } = setup();
    client.setQueryData(clients.keys.list({}), [ANA]);
    api.detail.mockRejectedValue(
      Object.assign(new Error("Not Found"), { status: 404 }),
    );
    await expect(run(client, clients.read(), 1)).rejects.toBeInstanceOf(
      ResourceGoneError,
    );
    expect(isStale(client, clients.keys.list({}))).toBe(true);
  });
});

describe("registro que já não existe", () => {
  const input = { id: 1, data: { name: "Bia" } };

  it.each([
    ["ApiError", { status: 404 }],
    ["axios", { response: { status: 404 } }],
  ])(
    "404 do %s ao editar e ao apagar busca a lista e diz o motivo",
    async (_name, cause) => {
      const { api, client, clients } = setup();
      const error = Object.assign(new Error("Not Found"), cause);
      api.update.mockRejectedValue(error);
      api.remove.mockRejectedValue(error);
      for (const write of [
        () => run(client, clients.update(), input),
        () => run(client, clients.remove(), 1),
      ]) {
        client.setQueryData(clients.keys.list({}), [ANA]);
        client.setQueryData(clients.detail(1).queryKey, ANA);
        const failure = await write().catch((reason: unknown) => reason);
        expect(failure).toBeInstanceOf(ResourceGoneError);
        expect(failure).toMatchObject({ status: 404, cause: error });
        expect(toApiError(failure).message).toBe(GONE_MESSAGE);
        expect(isStale(client, clients.keys.list({}))).toBe(true);
        expect(client.getQueryState(clients.keys.detail(1))).toBeUndefined();
      }
    },
  );

  it("outro erro passa como veio, sem buscar a lista", async () => {
    const { api, client, clients } = setup();
    const error = Object.assign(new Error("Conflict"), { status: 409 });
    client.setQueryData(clients.keys.list({}), [ANA]);
    api.update.mockRejectedValue(error);
    await expect(run(client, clients.update(), input)).rejects.toBe(error);
    expect(isStale(client, clients.keys.list({}))).toBe(false);
  });

  it("criar com 404 não é registro que sumiu: a rota é que falta", async () => {
    const { api, client, clients } = setup();
    const error = Object.assign(new Error("Not Found"), { status: 404 });
    api.create.mockRejectedValue(error);
    const data = { name: "Ana", cents: 1 };
    await expect(run(client, clients.create(), data)).rejects.toBe(error);
  });

  it.each([
    ["fieldErrors", { fieldErrors: { cityId: "Cidade não encontrada" } }],
    ["errors", { body: { errors: { cityId: ["Cidade não encontrada"] } } }],
    [
      "lista com campo, no axios",
      {
        response: {
          status: 404,
          data: { errors: [{ field: "cityId", message: "Não encontrada" }] },
        },
      },
    ],
    [
      "dentro de error",
      { body: { error: { fieldErrors: { cityId: "Não encontrada" } } } },
    ],
  ])("404 com erro de campo passa como veio: %s", async (_name, cause) => {
    const { api, client, clients } = setup();
    const error = Object.assign(new Error("Not Found"), {
      status: 404,
      ...cause,
    });
    client.setQueryData(clients.keys.list({}), [ANA]);
    api.update.mockRejectedValue(error);
    await expect(run(client, clients.update(), input)).rejects.toBe(error);
    expect(isStale(client, clients.keys.list({}))).toBe(false);
  });

  it.each([
    { status: 404 },
    { status: 404, body: { message: "Not Found", error: "Not Found" } },
    { status: 404, body: { errors: ["Not Found"] } },
    { status: 404, body: { errors: [{ message: "Not Found" }] } },
    { status: 404, body: { errors: {}, detail: "Not Found" } },
    { status: 404, body: "Cannot PUT /clients/1", fieldErrors: undefined },
  ])("404 sem campo é registro que sumiu: %j", (error) => {
    expect(isGoneError(error)).toBe(true);
  });

  it("isNotFoundError lê o status dos dois formatos", () => {
    expect(isNotFoundError({ status: 404 })).toBe(true);
    expect(isNotFoundError({ response: { status: 404 } })).toBe(true);
    expect(isNotFoundError({ status: 500 })).toBe(false);
    expect(isNotFoundError(null)).toBe(false);
  });
});
