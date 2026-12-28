import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryObserver,
} from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createSessionExpiredHandler } from "@/lib/session-expired";
import { isSamePath, toInternalPath } from "@/lib/session-expired.util";

const UNAUTHORIZED = { status: 401, url: "/api/orders" };

const goTo = (pathname: string, search = "", hash = "") =>
  vi.stubGlobal("window", { location: { pathname, search, hash } });

function setup() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const onExpire = vi.fn();
  const session = createSessionExpiredHandler({
    loginPath: "/login",
    getQueryClient: () => client,
    isPublicRequest: (url) => url.endsWith("/auth/login"),
    onExpire,
  });
  return { client, onExpire, session };
}

beforeEach(() => {
  goTo("/pedidos", "?page=2", "#item-9");
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("handleError", () => {
  it("vários 401 geram uma ação só, e release libera a próxima", () => {
    const { onExpire, session } = setup();
    expect(session.handleError(UNAUTHORIZED)).toBe(true);
    expect(session.handleError(UNAUTHORIZED)).toBe(true);
    expect(session.handleError({ response: { status: 401 } })).toBe(true);
    expect(onExpire).toHaveBeenCalledTimes(1);
    expect(onExpire).toHaveBeenCalledWith({
      returnTo: "/pedidos?page=2#item-9",
    });
    session.release();
    session.handleError(UNAUTHORIZED);
    expect(onExpire).toHaveBeenCalledTimes(2);
  });

  it.each([{ status: 403 }, { status: 500 }, new Error("x"), null, undefined])(
    "%j não é sessão expirada",
    (error) => {
      const { onExpire, session } = setup();
      expect(session.handleError(error)).toBe(false);
      expect(onExpire).not.toHaveBeenCalled();
    },
  );

  it.each([
    { status: 401, url: "https://api.test/auth/login" },
    { config: { url: "/auth/login" }, response: { status: 401 } },
  ])("senha errada no login não conta: %j", (error) => {
    const { onExpire, session } = setup();
    expect(session.handleError(error)).toBe(false);
    expect(onExpire).not.toHaveBeenCalled();
  });

  it("na página de login não faz nada, e não gasta a próxima", () => {
    const { onExpire, session } = setup();
    goTo("/login/", "?returnTo=%2Fpedidos");
    expect(session.handleError(UNAUTHORIZED)).toBe(true);
    expect(onExpire).not.toHaveBeenCalled();
    goTo("/pedidos");
    session.handleError(UNAUTHORIZED);
    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  it("no servidor não faz nada", () => {
    const { onExpire, session } = setup();
    vi.unstubAllGlobals();
    expect(session.handleError(UNAUTHORIZED)).toBe(true);
    expect(onExpire).not.toHaveBeenCalled();
  });
});

describe("cache", () => {
  it("quem está na tela perde o dado antigo e recebe o da próxima pessoa", async () => {
    const { client, onExpire, session } = setup();
    let person = "Ana";
    const queryFn = vi.fn(async () => person);
    const observer = new QueryObserver(client, { queryKey: ["me"], queryFn });
    // Parado e na tela, como uma busca com enabled falso.
    const paused = new QueryObserver<string>(client, {
      queryKey: ["draft"],
      enabled: false,
    });
    const stops = [observer.subscribe(vi.fn()), paused.subscribe(vi.fn())];
    client.setQueryData(["draft"], "rascunho de Ana");
    client.setQueryData(["orders"], ["pedido de Ana"]);
    await vi.waitFor(() =>
      expect(observer.getCurrentResult().data).toBe("Ana"),
    );

    onExpire.mockImplementation(() => {
      expect(observer.getCurrentResult().data).toBeUndefined();
      expect(paused.getCurrentResult().data).toBeUndefined();
      expect(client.getQueryData(["orders"])).toBeUndefined();
    });
    session.handleError(UNAUTHORIZED);
    expect(onExpire).toHaveBeenCalledTimes(1);
    // Buscar agora só daria outro 401.
    expect(queryFn).toHaveBeenCalledTimes(1);

    person = "Bia";
    session.release();
    await vi.waitFor(() =>
      expect(observer.getCurrentResult().data).toBe("Bia"),
    );
    for (const stop of stops) stop();
  });

  it("busca em andamento é cancelada e volta depois do login", async () => {
    const { client, session } = setup();
    let answerOld: (person: string) => void = () => {};
    const queryFn = vi
      .fn<() => Promise<string>>()
      .mockReturnValueOnce(
        new Promise((resolve) => {
          answerOld = resolve;
        }),
      )
      .mockResolvedValue("Bia");
    const observer = new QueryObserver(client, { queryKey: ["me"], queryFn });
    const stop = observer.subscribe(vi.fn());
    session.handleError(UNAUTHORIZED);
    answerOld("Ana");
    await Promise.resolve();
    expect(observer.getCurrentResult()).toMatchObject({
      data: undefined,
      fetchStatus: "idle",
    });
    session.release();
    await vi.waitFor(() =>
      expect(observer.getCurrentResult().data).toBe("Bia"),
    );
    stop();
  });

  it("ligado no onError dos caches, a query e a mutation que falharam não quebram", async () => {
    const onExpire = vi.fn();
    const onError = (error: unknown) => session.handleError(error);
    const client = new QueryClient({
      queryCache: new QueryCache({ onError }),
      mutationCache: new MutationCache({ onError }),
      defaultOptions: { queries: { retry: false } },
    });
    const session = createSessionExpiredHandler({
      loginPath: "/login",
      getQueryClient: () => client,
      onExpire,
    });
    const queryFn = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(UNAUTHORIZED)
      .mockResolvedValue("Bia");
    const observer = new QueryObserver(client, { queryKey: ["me"], queryFn });
    const stop = observer.subscribe(vi.fn());
    await vi.waitFor(() => expect(onExpire).toHaveBeenCalledTimes(1));
    expect(observer.getCurrentResult()).toMatchObject({
      status: "pending",
      fetchStatus: "idle",
      error: null,
    });
    session.release();
    await vi.waitFor(() =>
      expect(observer.getCurrentResult().data).toBe("Bia"),
    );

    const save = client.getMutationCache().build(client, {
      mutationFn: () => Promise.reject(UNAUTHORIZED),
    });
    await expect(save.execute(undefined)).rejects.toBe(UNAUTHORIZED);
    expect(onExpire).toHaveBeenCalledTimes(2);
    expect(observer.getCurrentResult().data).toBeUndefined();
    stop();
  });

  it("mutation que esperava a conexão não sai no nome de outra pessoa", () => {
    const { client, session } = setup();
    client.getMutationCache().build(client, { mutationKey: ["pay"] });
    session.handleError(UNAUTHORIZED);
    expect(client.getMutationCache().getAll()).toEqual([]);
  });
});

describe("toInternalPath", () => {
  it.each([
    ["/pedidos?page=2#item-9", "/pedidos?page=2#item-9"],
    ["/", "/"],
    ["/busca?q=//x.com", "/busca?q=//x.com"],
    ["//evil.test", null],
    ["/\\evil.test", null],
    ["/\t/evil.test", null],
    ["/x/..//evil.test", null],
    ["/./\\evil.test", null],
    ["https://evil.test", null],
    ["javascript:alert(1)", null],
    ["pedidos", null],
    ["", null],
    [undefined, null],
    [["/pedidos"], null],
  ])("%j vira %j", (value, expected) => {
    expect(toInternalPath(value)).toBe(expected);
  });
});

describe("isSamePath", () => {
  it.each(["/login", "/login/", "/Login", "/LOGIN/", "/%6Cogin", "/%4Cogin"])(
    "%s é o login",
    (path) => expect(isSamePath(path, "/login")).toBe(true),
  );

  it.each(["/login2", "/a/login", "/login%2Fa", "/%", "/%256Cogin", "/"])(
    "%s não é",
    (path) => expect(isSamePath(path, "/login")).toBe(false),
  );
});
