import { describe, expect, it, vi } from "vitest";

import {
  focusFirstInvalid,
  readListMessage,
} from "@/components/form/form-array-field.util";

describe("readListMessage", () => {
  it("lê o erro da lista com linhas, sem linhas e só das linhas", () => {
    const rowError = { name: { type: "x", message: "Informe o nome" } };
    const withRows = Object.assign([rowError], {
      root: { type: "too_small", message: "Informe ao menos 2" },
    });
    expect(readListMessage(withRows)).toBe("Informe ao menos 2");
    expect(readListMessage({ type: "x", message: "Informe um" })).toBe(
      "Informe um",
    );
    expect(readListMessage([rowError])).toBe("");
    expect(readListMessage(undefined)).toBe("");
  });

  it("linha com campo chamado message não vira erro da lista", () => {
    expect(readListMessage([{ message: { message: "Escreva" } }])).toBe("");
  });
});

describe("focusFirstInvalid", () => {
  const createField = (disabled = false) => ({
    _f: { ref: { focus: vi.fn(), disabled } },
  });

  it("vai linha por linha, e entra em grupo e em lista de dentro", () => {
    const [first, second, nested] = [
      createField(),
      createField(),
      createField(),
    ];
    const fields = {
      _f: createField()._f,
      10: { name: first },
      2: { name: second, prices: { 0: { value: nested } } },
    };
    const errors: unknown[] = [];
    errors[10] = { name: { message: "a" } };
    errors[2] = { prices: [{ value: { message: "b" } }] };
    expect(focusFirstInvalid(fields, errors)).toBe(true);
    expect(nested._f.ref.focus).toHaveBeenCalledOnce();
    expect(first._f.ref.focus).not.toHaveBeenCalled();
    expect(second._f.ref.focus).not.toHaveBeenCalled();
  });

  it("pula desabilitado e diz quando não achou", () => {
    const fields = { 0: { name: createField(true) } };
    expect(focusFirstInvalid(fields, [{ name: { message: "a" } }])).toBe(false);
    expect(focusFirstInvalid(fields, { root: { message: "a" } })).toBe(false);
    expect(focusFirstInvalid(undefined, undefined)).toBe(false);
  });
});
