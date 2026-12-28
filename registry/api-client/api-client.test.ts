import { describe, expect, expectTypeOf, it, vi } from "vitest";
import { z } from "zod";

import { createApiClient } from "@/lib/api-client";
import { ApiError, toApiError } from "@/lib/api-client.error";
import {
  isAbortError,
  readFieldErrors,
  toErrorMessage,
  toRequestUrl,
} from "@/lib/api-client.util";

const clientSchema = z.object({ id: z.number(), name: z.string() });
const CLIENT = { id: 1, name: "Ana" };

function createApi(reply: () => Response | Promise<Response>) {
  const send = vi.fn<typeof fetch>(async () => reply());
  const api = createApiClient({ baseUrl: "https://api.test/v1", fetch: send });
  return { api, send };
}

const catchError = (promise: Promise<unknown>) =>
  promise.then(
    () => undefined,
    (error: unknown) => error,
  );

describe("endereço", () => {
  it.each([
    ["https://api.test/v1", "/clients", "https://api.test/v1/clients"],
    ["https://api.test/v1/", "clients", "https://api.test/v1/clients"],
    ["/api", "/clients", "/api/clients"],
    ["/api", "", "/api"],
    // Endereço de fora no caminho não leva o cabeçalho para outro servidor.
    ["https://api.test", "//evil.test/x", "https://api.test/evil.test/x"],
    ["", "/\\evil.test/x", "/evil.test/x"],
    ["/", "/\t/evil.test/x", "/evil.test/x"],
    ["", "\n/evil.test/x", "/evil.test/x"],
    ["", " \\/evil.test/x", "/evil.test/x"],
  ])("%s mais %s", (baseUrl, path, expected) => {
    expect(toRequestUrl(baseUrl, path)).toBe(expected);
  });

  it("tira vazio, mantém false e 0, e repete a chave da lista", () => {
    const searchParams = {
      page: 0,
      active: false,
      search: undefined,
      status: ["open", "paid"],
      owner: null,
      name: "São João & Cia",
    };
    expect(toRequestUrl("/api", "/x", searchParams)).toBe(
      "/api/x?page=0&active=false&status=open&status=paid&name=S%C3%A3o+Jo%C3%A3o+%26+Cia",
    );
    expect(toRequestUrl("/api", "/x?a=1", { b: 2 })).toBe("/api/x?a=1&b=2");
  });
});

describe("resposta", () => {
  it("valida e tipa pelo schema", async () => {
    const { api } = createApi(() => Response.json({ ...CLIENT, extra: true }));
    const client = await api.get("/clients/1", { schema: clientSchema });
    expect(client).toEqual(CLIENT);
    expectTypeOf(client).toEqualTypeOf<z.output<typeof clientSchema>>();
    const unchecked = await api.get("/clients/1");
    expectTypeOf(unchecked).toEqualTypeOf<unknown>();
  });

  it("204 e corpo vazio devolvem undefined", async () => {
    const { api } = createApi(() => new Response(null, { status: 204 }));
    expect(await api.delete("/clients/1")).toBeUndefined();
    const empty = createApi(() => new Response("", { status: 200 }));
    expect(await empty.api.post("/clients")).toBeUndefined();
  });

  it("corpo que não é JSON vira texto", async () => {
    const { api } = createApi(() => new Response("123"));
    expect(await api.get("/version", { schema: z.string() })).toBe("123");
  });

  it("fora do schema lança ApiError com o corpo e o erro do zod", async () => {
    const { api } = createApi(() => Response.json({ id: "1" }));
    const error = await catchError(api.get("/x", { schema: clientSchema }));
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 200,
      message: "O servidor respondeu em um formato inesperado.",
      body: { id: "1" },
      url: "https://api.test/v1/x",
      cause: expect.any(z.ZodError),
    });
  });

  it("página de login no lugar do JSON não passa por dado", async () => {
    const { api } = createApi(() => new Response("<html>login</html>"));
    const error = await catchError(api.get("/x", { schema: clientSchema }));
    expect(error).toBeInstanceOf(ApiError);
  });
});

describe("envio", () => {
  it("manda JSON, cabeçalho do momento e o signal", async () => {
    let token = "a";
    const send = vi.fn<typeof fetch>(async () => Response.json(CLIENT));
    const api = createApiClient({
      baseUrl: "/api",
      getHeaders: async () => ({ Authorization: token }),
      credentials: "include",
      fetch: send,
    });
    const { signal } = new AbortController();
    await api.post("/clients", { body: { name: "Ana" }, signal });
    token = "b";
    await api.get("/clients", { headers: { "X-Trace": "1" } });

    const [, first] = send.mock.calls[0] || [];
    const [, second] = send.mock.calls[1] || [];
    expect(first).toMatchObject({
      method: "POST",
      body: '{"name":"Ana"}',
      credentials: "include",
    });
    expect(first?.signal).toBe(signal);
    const headers = new Headers(first?.headers);
    expect(headers.get("Authorization")).toBe("a");
    expect(headers.get("Content-Type")).toBe("application/json");
    expect(new Headers(second?.headers).get("Authorization")).toBe("b");
    expect(new Headers(second?.headers).get("X-Trace")).toBe("1");
    expect(new Headers(second?.headers).has("Content-Type")).toBe(false);
  });

  it("FormData vai sem Content-Type", async () => {
    const { api, send } = createApi(() => new Response(null, { status: 204 }));
    const body = new FormData();
    await api.post("/files", { body });
    const [, init] = send.mock.calls[0] || [];
    expect(init?.body).toBe(body);
    expect(new Headers(init?.headers).has("Content-Type")).toBe(false);
  });

  it("Content-Type de getHeaders não vai com FormData, e o da chamada vai", async () => {
    const send = vi.fn<typeof fetch>(async () => Response.json(null));
    const api = createApiClient({
      baseUrl: "/api",
      getHeaders: () => ({ "Content-Type": "application/json", "X-Id": "1" }),
      fetch: send,
    });
    const readSentHeaders = () => new Headers(send.mock.lastCall?.[1]?.headers);

    await api.post("/files", { body: new FormData() });
    expect(readSentHeaders().has("Content-Type")).toBe(false);
    expect(readSentHeaders().get("X-Id")).toBe("1");

    const headers = { "Content-Type": "application/pdf" };
    await api.post("/files", { body: new Blob(["x"]), headers });
    expect(readSentHeaders().get("Content-Type")).toBe("application/pdf");

    // Texto pronto: só quem chama sabe o que há nele.
    await api.post("/files", { body: "{}" });
    expect(readSentHeaders().get("Content-Type")).toBe("application/json");
  });

  it("bytes e stream vão como estão, e não como JSON", async () => {
    const { api, send } = createApi(() => Response.json(null));
    const bytes = new Uint8Array([1, 2, 3]);
    await api.post("/files", { body: bytes });
    expect(send.mock.lastCall?.[1]?.body).toBe(bytes);

    const stream = new Blob(["abc"]).stream();
    await api.post("/files", { body: stream });
    const init = send.mock.lastCall?.[1];
    expect(init?.body).toBe(stream);
    // Sem o duplex, o Request do navegador recusa o stream.
    const sent = new Request("https://api.test/files", init);
    expect(await sent.text()).toBe("abc");
  });
});

describe("falha", () => {
  it("lê mensagem, campos e corpo", async () => {
    const body = {
      message: "Dados inválidos",
      errors: { email: ["E-mail em uso", "Outro"] },
    };
    const { api } = createApi(() => Response.json(body, { status: 422 }));
    const error = await catchError(api.post("/clients", { body: {} }));
    expect(error).toMatchObject({
      status: 422,
      message: "Dados inválidos",
      fieldErrors: { email: "E-mail em uso" },
      body,
    });
  });

  it("sem conexão tem status 0", async () => {
    const { api } = createApi(() => Promise.reject(new TypeError("Failed")));
    expect(await catchError(api.get("/x"))).toMatchObject({
      name: "ApiError",
      status: 0,
      message: expect.stringContaining("conexão"),
    });
  });

  it("tempo esgotado não é cancelamento", async () => {
    const reason = new DOMException("x", "TimeoutError");
    const { api } = createApi(() => Promise.reject(reason));
    expect(await catchError(api.get("/x"))).toMatchObject({
      status: 0,
      message: expect.stringContaining("demorou"),
    });
  });

  it("cancelamento passa como veio", async () => {
    const reason = new DOMException("x", "AbortError");
    const { api } = createApi(() => Promise.reject(reason));
    const error = await catchError(api.get("/x"));
    expect(error).toBe(reason);
    expect(isAbortError(error)).toBe(true);
    expect(isAbortError({ name: "CanceledError" })).toBe(true);
    expect(isAbortError(new Error("x"))).toBe(false);
  });
});

describe("falha antes do envio", () => {
  const failWith = (error: unknown) => {
    const send = vi.fn<typeof fetch>(async () => Response.json(null));
    const api = createApiClient({
      baseUrl: "/api",
      getHeaders: () => Promise.reject(error),
      fetch: send,
    });
    return catchError(api.get("/x"));
  };

  it("getHeaders que rejeita vira ApiError, com o status da renovação", async () => {
    const cause = new Error("x");
    const error = await failWith(cause);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 0, cause });

    const renewal = new ApiError({ status: 401, message: "Entre de novo" });
    expect(await failWith(renewal)).toBe(renewal);
    const axiosError = { isAxiosError: true, response: { status: 401 } };
    expect(await failWith(axiosError)).toMatchObject({
      name: "ApiError",
      status: 401,
    });
    const abort = new DOMException("x", "AbortError");
    expect(await failWith(abort)).toBe(abort);
  });

  it("cabeçalho inválido e corpo que não vira JSON também", async () => {
    const { api, send } = createApi(() => Response.json(null));
    const headers = { Authorization: "a\nb" };
    expect(await catchError(api.get("/x", { headers }))).toBeInstanceOf(
      ApiError,
    );
    const body: Record<string, unknown> = {};
    body.self = body;
    expect(await catchError(api.post("/x", { body }))).toBeInstanceOf(ApiError);
    expect(send).not.toHaveBeenCalled();
  });
});

describe("cancelamento com motivo próprio", () => {
  const abortWith = async (reason: unknown) => {
    const controller = new AbortController();
    controller.abort(reason);
    const api = createApiClient({ baseUrl: "https://api.test" });
    return catchError(api.get("/x", { signal: controller.signal }));
  };

  it("continua sendo cancelamento, menos por tempo esgotado", async () => {
    expect(isAbortError(await abortWith("saiu da tela"))).toBe(true);
    expect(isAbortError(await abortWith(new Error("x")))).toBe(true);
    const timeout = new DOMException("x", "TimeoutError");
    expect(await abortWith(timeout)).toMatchObject({
      name: "ApiError",
      message: expect.stringContaining("demorou"),
    });
  });
});

describe("toErrorMessage", () => {
  it.each([
    [
      409,
      { message: "CPF já cadastrado", error: "Conflict" },
      "CPF já cadastrado",
    ],
    [
      400,
      { message: ["Informe o nome.", "Informe o CPF."] },
      "Informe o nome. Informe o CPF.",
    ],
    [400, { error: { message: "Saldo insuficiente" } }, "Saldo insuficiente"],
    [400, { title: "Bad", detail: "Cupom vencido" }, "Cupom vencido"],
    [400, "Cupom vencido", "Cupom vencido"],
    [404, "<html><h1>404</h1></html>", "Não encontramos o que você pediu."],
    [403, undefined, "Você não tem permissão para fazer isso."],
    [418, {}, "Algo deu errado. Tente de novo."],
    [400, "x".repeat(301), "Confira os dados e tente de novo."],
  ])("%d com %j", (status, body, expected) => {
    expect(toErrorMessage(status, body)).toBe(expected);
  });

  it("não mostra texto de erro interno", () => {
    const body = { message: 'relation "users" does not exist' };
    expect(toErrorMessage(500, body)).toContain("servidor");
    expect(toErrorMessage(500, body)).not.toContain("users");
  });
});

describe("readFieldErrors", () => {
  it.each([
    [{ errors: { email: "Em uso" } }, { email: "Em uso" }],
    [
      { issues: [{ path: ["address", "zip"], message: "CEP inválido" }] },
      { "address.zip": "CEP inválido" },
    ],
    [
      { errors: [{ path: ["items", 0, "name"], message: "Informe" }] },
      { "items.0.name": "Informe" },
    ],
    [
      {
        errors: [
          { field: "cpf", msg: "Primeiro" },
          { field: "cpf", msg: "Segundo" },
        ],
      },
      { cpf: "Primeiro" },
    ],
    [
      { error: { formErrors: [], fieldErrors: { name: ["Curto"] } } },
      { name: "Curto" },
    ],
    [
      { detail: [{ loc: ["body", "address", "zip"], msg: "CEP inválido" }] },
      { "address.zip": "CEP inválido" },
    ],
    [{ detail: [{ loc: ["query"], msg: "Informe" }] }, { query: "Informe" }],
    [{ details: [{ field: "cpf", message: "Inválido" }] }, { cpf: "Inválido" }],
    [
      { code: "invalid", fields: { email: "Em uso", age: null } },
      { email: "Em uso" },
    ],
    [{ error: { fields: { email: ["Em uso"] } } }, { email: "Em uso" }],
    // Só os nomes, sem texto: não há o que mostrar no campo.
    [{ message: "Falhou", fields: ["email"] }, undefined],
    // Dados soltos sobre o erro: não são campos do formulário.
    [{ details: { resource: "client", id: "5" } }, undefined],
    [{ detail: "Cupom vencido" }, undefined],
    [{ error: { message: "Falhou" } }, undefined],
    [{ errors: ["Falhou"] }, undefined],
    [{ message: "Falhou", statusCode: 400 }, undefined],
    ["texto", undefined],
    [null, undefined],
  ])("%j", (body, expected) => {
    expect(readFieldErrors(body)).toEqual(expected);
  });
});

describe("toApiError", () => {
  it("entende erro no formato do axios", () => {
    const error = Object.assign(new Error("Request failed with status 422"), {
      isAxiosError: true,
      config: { url: "/clients" },
      response: {
        status: 422,
        data: { message: "Dados inválidos", errors: { cpf: "Inválido" } },
      },
    });
    const result = toApiError(error);
    expect(result).toBeInstanceOf(ApiError);
    expect(result).toMatchObject({
      status: 422,
      message: "Dados inválidos",
      fieldErrors: { cpf: "Inválido" },
      url: "/clients",
      cause: error,
    });
  });

  it("axios sem resposta é falta de conexão", () => {
    const error = Object.assign(new Error("Network Error"), {
      isAxiosError: true,
    });
    expect(toApiError(error)).toMatchObject({
      status: 0,
      message: expect.stringContaining("conexão"),
    });
  });

  it("cópia simples de um ApiError mantém status, texto e campos", () => {
    const copy = {
      status: 422,
      message: "Dados inválidos",
      fieldErrors: { cpf: "Inválido" },
    };
    expect(toApiError(copy)).toMatchObject({ name: "ApiError", ...copy });
    const offline = { status: 0, message: "Sem resposta" };
    expect(toApiError(offline)).toMatchObject(offline);
  });

  it("Response lançada e Error com status usam o texto do status", () => {
    expect(toApiError(new Response(null, { status: 404 }))).toMatchObject({
      status: 404,
      message: "Não encontramos o que você pediu.",
    });
    const technical = Object.assign(new Error("Request failed: 409"), {
      status: 409,
    });
    expect(toApiError(technical)).toMatchObject({
      status: 409,
      message: expect.stringContaining("já existe"),
    });
  });

  it("não troca ApiError, e erro de código não vira falta de conexão", () => {
    const error = new ApiError({ status: 404, message: "x" });
    expect(toApiError(error)).toBe(error);
    expect(toApiError(new TypeError("x is undefined")).message).toBe(
      "Algo deu errado. Tente de novo.",
    );
    expect(toApiError(undefined).status).toBe(0);
  });
});
