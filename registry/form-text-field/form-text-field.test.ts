import { describe, expect, it } from "vitest";

import { toMaskEdit } from "@/components/form/form-text-field.util";
import { maskCpf, maskDocument, maskPhone } from "@/lib/format-br";

import type { TextMask } from "./form-text-field.interface";

const CARET = "|";

// "111|.444" é o texto com o cursor depois do terceiro dígito.
function edit(
  mask: TextMask,
  previousText: string,
  textWithCaret: string,
  inputType = "insertText",
) {
  const result = toMaskEdit({
    text: textWithCaret.replace(CARET, ""),
    caret: textWithCaret.indexOf(CARET),
    previousText,
    inputType,
    mask,
  });
  return (
    result.text.slice(0, result.caret) + CARET + result.text.slice(result.caret)
  );
}

describe("cursor da máscara", () => {
  it.each([
    ["digita no fim", "111", "1114|", "111.4|"],
    ["insere no meio", "111.444.777-3", "1119|.444.777-3", "111.9|44.477-73"],
    ["insere no começo", "111.444", "9|111.444", "9|11.144.4"],
    ["cola tudo", "", "11144477735|", "111.444.777-35|"],
    ["recebe caractere inválido", "111.444", "111a|.444", "111a|.444"],
  ])("%s", (_case, previousText, text, expected) => {
    expect(edit(maskCpf, previousText, text)).toBe(expected);
  });

  it("troca um dígito no meio sem mudar os outros", () => {
    const removed = edit(
      maskCpf,
      "111.444.777-35",
      "111.4|4.777-35",
      "deleteContentBackward",
    );
    expect(removed).toBe("111.4|47.773-5");

    const typed = edit(maskCpf, "111.447.773-5", "111.49|47.773-5");
    expect(typed).toBe("111.49|4.777-35");
  });

  it("apaga o dígito vizinho quando a tecla só tiraria a pontuação", () => {
    expect(edit(maskCpf, "111.444", "111|444", "deleteContentBackward")).toBe(
      "11|4.44",
    );
    expect(edit(maskCpf, "111.444", "111|444", "deleteContentForward")).toBe(
      "111|.44",
    );
  });

  it("não apaga dígito ao recortar só a pontuação", () => {
    expect(edit(maskCpf, "111.444", "111|444", "deleteByCut")).toBe("111|.444");
  });

  it("não trava no parêntese do telefone", () => {
    expect(edit(maskPhone, "(8", "(|", "deleteContentBackward")).toBe("|");
    expect(edit(maskPhone, "(81) 9", "(81)|9", "deleteContentBackward")).toBe(
      "(8|9",
    );
  });

  it("tira o +55 e mantém o cursor pelo que vem depois dele", () => {
    expect(edit(maskPhone, "", "+5581900001234|")).toBe("(81) 90000-1234|");
    expect(edit(maskPhone, "", "+55819|0000123")).toBe("(81) 9|0000-123");
  });

  it("acompanha a troca de CPF para CNPJ e a letra em minúscula", () => {
    expect(edit(maskDocument, "111.444.777-35", "111.4a|44.777-35")).toBe(
      "11.14A|.447/7735",
    );
  });

  it("não perde o cursor em máscara que corta o excesso", () => {
    const maskZipCode = (value: string) =>
      value
        .replace(/\D/g, "")
        .slice(0, 8)
        .replace(/^(\d{5})(\d)/, "$1-$2");
    expect(edit(maskZipCode, "12345-678", "129|345-678")).toBe("129|34-567");
  });
});
