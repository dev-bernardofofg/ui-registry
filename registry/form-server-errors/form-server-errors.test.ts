import { zodResolver } from "@hookform/resolvers/zod";
import { createFormControl, get } from "react-hook-form";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { ApiError, toApiError } from "@/lib/api-client.error";
import { applyServerErrors } from "@/lib/form-server-errors";
import { joinMessages, sortServerErrors } from "@/lib/form-server-errors.util";

const schema = z.object({
  name: z.string(),
  email: z.string(),
  items: z.array(z.object({ name: z.string() })),
});
const FIELDS = ["name", "email", "items", "items.*.name"] as const;

const toError = (fieldErrors?: Record<string, string>) =>
  new ApiError({ status: 422, message: "Confira os dados.", fieldErrors });

// O exemplo do docs, igual: se ele mudar aqui, mude lá.
function toFormError(error: unknown) {
  const apiError = toApiError(error);
  if (!apiError.fieldErrors) return error;
  const { monthlyFeeCents, ...fieldErrors } = apiError.fieldErrors;
  if (monthlyFeeCents) fieldErrors.monthlyFee = monthlyFeeCents;
  return new ApiError({ ...apiError, message: apiError.message, fieldErrors });
}

function createForm() {
  const form = createFormControl({
    resolver: zodResolver(schema),
    defaultValues: { name: "a", email: "b", items: [{ name: "c" }] },
  });
  const focused: string[] = [];
  const inputs = ["items.0.name", "email", "name"] as const;
  const change = new Map<string, (value: string) => Promise<unknown>>();
  // Monta fora da ordem da tela, como campo que aparece depois.
  for (const name of inputs) {
    const field = form.register(name);
    field.ref({ name, value: "x", focus: () => focused.push(name) });
    change.set(name, async (value) =>
      field.onChange({ type: "change", target: { name, value } }),
    );
  }
  const readMessage = (name: string): string | undefined =>
    get(form.control._formState.errors, `${name}.message`);
  return { ...form, focused, change, readMessage };
}

describe("applyServerErrors", () => {
  it("marca os campos e foca o primeiro na ordem da tela", () => {
    const { setError, getValues, focused, readMessage } = createForm();
    const names = applyServerErrors({
      error: toError({
        "items[0].name": "Produto fora de linha",
        email: "E-mail já cadastrado",
      }),
      setError,
      getValues,
      fields: FIELDS,
    });
    expect(names).toEqual(["email", "items.0.name"]);
    expect(readMessage("email")).toBe("E-mail já cadastrado");
    expect(readMessage("items.0.name")).toBe("Produto fora de linha");
    expect(readMessage("root")).toBeUndefined();
    expect(focused).toEqual(["email"]);
  });

  it("campo que a tela não tem vai para a mensagem geral", () => {
    const { setError, getValues, focused, readMessage } = createForm();
    applyServerErrors({
      error: toError({
        "items.0.price": "Preço vencido",
        zip: "CEP inválido",
        name: "Nome curto",
      }),
      setError,
      getValues,
      fields: FIELDS,
    });
    expect(readMessage("root")).toBe(
      "Confira os dados. Preço vencido. CEP inválido.",
    );
    expect(readMessage("name")).toBe("Nome curto");
    expect(readMessage("items.0.price")).toBeUndefined();
    expect(focused).toEqual(["name"]);
  });

  it("linha que não existe na tela vai para a mensagem geral", () => {
    const { setError, getValues, focused, readMessage } = createForm();
    const names = applyServerErrors({
      // A API conta a partir de 1, ou a linha já saiu.
      error: toError({ "items.1.name": "Produto fora de linha" }),
      setError,
      getValues,
      fields: FIELDS,
    });
    expect(names).toEqual([]);
    expect(readMessage("items.1.name")).toBeUndefined();
    expect(readMessage("root")).toBe(
      "Confira os dados. Produto fora de linha.",
    );
    expect(focused).toEqual([]);
  });

  it("sem campos, usa a mensagem da API, e fallback para erro de código", () => {
    const { setError, getValues, readMessage } = createForm();
    const fallback = "Não foi possível salvar o cliente.";
    applyServerErrors({
      error: toError(),
      setError,
      getValues,
      fields: FIELDS,
      fallback,
    });
    expect(readMessage("root")).toBe("Confira os dados.");
    applyServerErrors({
      error: new TypeError("x is undefined"),
      setError,
      getValues,
      fields: FIELDS,
      fallback,
    });
    expect(readMessage("root")).toBe(fallback);
  });

  it("exemplo do docs troca o nome do campo e mantém o resto", () => {
    const error = toError({ monthlyFeeCents: "Acima do limite", name: "Curto" });
    expect(toFormError(error)).toMatchObject({
      status: 422,
      message: "Confira os dados.",
      fieldErrors: { monthlyFee: "Acima do limite", name: "Curto" },
    });
    const axiosError = {
      isAxiosError: true,
      response: { status: 422, data: { errors: { monthlyFeeCents: ["Alto"] } } },
    };
    expect(toFormError(axiosError)).toMatchObject({
      fieldErrors: { monthlyFee: "Alto" },
    });
    const aborted = new DOMException("", "AbortError");
    expect(toFormError(aborted)).toBe(aborted);
    const redirect = Object.assign(new Error("NEXT_REDIRECT"), {
      digest: "NEXT_REDIRECT;replace;/login;307;",
    });
    expect(toFormError(redirect)).toBe(redirect);
  });

  it("cancelamento não é falha", () => {
    const setError = vi.fn();
    const getValues = vi.fn();
    const error = new DOMException("", "AbortError");
    expect(
      applyServerErrors({ error, setError, getValues, fields: FIELDS }),
    ).toEqual([]);
    expect(setError).not.toHaveBeenCalled();
  });

  it("redirect() e notFound() do Next.js seguem adiante", () => {
    const setError = vi.fn();
    const getValues = vi.fn();
    const error = Object.assign(new Error("NEXT_REDIRECT"), {
      digest: "NEXT_REDIRECT;replace;/pedidos;307;",
    });
    expect(() =>
      applyServerErrors({ error, setError, getValues, fields: FIELDS }),
    ).toThrow(error);
    expect(setError).not.toHaveBeenCalled();
  });

  it("editar o campo tira só o erro dele", async () => {
    const { setError, getValues, handleSubmit, change, readMessage } =
      createForm();
    await handleSubmit(() => {
      applyServerErrors({
        error: toError({ email: "Já existe", "items.0.name": "Sem estoque" }),
        setError,
        getValues,
        fields: FIELDS,
      });
    })();
    await change.get("items.0.name")?.("novo");
    expect(readMessage("items.0.name")).toBeUndefined();
    expect(readMessage("email")).toBe("Já existe");
    await change.get("email")?.("novo");
    expect(readMessage("email")).toBeUndefined();
  });

  it("erro da lista inteira convive com o da linha", () => {
    const { setError, getValues, readMessage } = createForm();
    applyServerErrors({
      error: toError({ "items.0.name": "Sem estoque", items: "Pedido grande" }),
      setError,
      getValues,
      fields: FIELDS,
    });
    expect(readMessage("items")).toBe("Pedido grande");
    expect(readMessage("items.0.name")).toBe("Sem estoque");
  });
});

describe("partes", () => {
  it("nome do objeto não casa com campo", () => {
    const { placed, unplaced } = sortServerErrors({
      fieldErrors: { constructor: "x", "items.name": "y" },
      fields: FIELDS,
      values: {},
    });
    expect(placed).toEqual([]);
    expect(unplaced).toEqual(["x", "y"]);
  });

  it("junta frases sem repetir", () => {
    expect(joinMessages(["Falhou", "Falhou"])).toBe("Falhou");
    expect(joinMessages(["", "Falhou"])).toBe("Falhou");
    expect(joinMessages(["Falhou!", "CEP inválido"])).toBe(
      "Falhou! CEP inválido.",
    );
  });
});
