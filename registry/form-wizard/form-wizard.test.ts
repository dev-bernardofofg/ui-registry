import type { FieldErrors } from "react-hook-form";
import { describe, expect, it } from "vitest";

import {
  findFirstError,
  toTriggerNames,
} from "@/components/form/form-wizard.util";

import { toUncoveredErrors } from "@/components/form/form-error-summary.util";
import type { EventFormInput } from "./form-wizard.demo.interface";

const error = (message: string) => ({ type: "custom", message });

describe("form-wizard", () => {
  it("valida a lista inteira uma vez", () => {
    expect(
      toTriggerNames(["name", "items", "items.*.name", "groups.*.parts.*.sku"]),
    ).toEqual(["name", "items", "groups"]);
  });

  it("acha o primeiro erro na ordem da tela, e só da etapa", () => {
    const errors: FieldErrors<EventFormInput> = {
      email: error("E-mail inválido"),
      name: error("Informe o nome"),
      guests: [undefined, { name: error("Informe o convidado") }],
    };
    expect(findFirstError(errors, ["name", "email"])).toBe("name");
    expect(findFirstError(errors, ["guests.*.name"])).toBe("guests.1.name");
    expect(findFirstError(errors, ["notes"])).toBeUndefined();
    expect(findFirstError({ root: error("Falhou") }, ["name"])).toBeUndefined();
  });

  it("o que nenhuma etapa mostra vira erro geral", () => {
    const errors = {
      root: error("Falhou"),
      "": error("Período inválido"),
      name: error("Informe o nome"),
      token: error("Token inválido"),
    };
    expect(toUncoveredErrors(errors, ["name", "notes"])).toEqual([
      { name: "", message: "Falhou" },
      { name: "", message: "Período inválido" },
      { name: "token", message: "Token inválido" },
    ]);
  });
});
