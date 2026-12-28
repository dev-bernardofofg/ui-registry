import {
  DELETE_FORWARD_PATTERN,
  DELETE_INPUT_PATTERN,
  MASK_PUNCTUATION_PATTERN,
} from "./form-text-field.constant";
import type {
  IInputDetails,
  IMaskEdit,
  IMaskEditInput,
} from "./form-text-field.interface";

// ui-registry: form-text-field v0.4.0
const toContent = (text: string) =>
  text.replace(MASK_PUNCTUATION_PATTERN, "").toLowerCase();

function removeFirstCharacter(text: string) {
  for (let index = 0; index < text.length; index++) {
    if (toContent(text.charAt(index))) {
      return text.slice(0, index) + text.slice(index + 1);
    }
  }
  return text;
}

function removeLastCharacter(text: string) {
  for (let index = text.length - 1; index >= 0; index--) {
    if (toContent(text.charAt(index))) {
      return text.slice(0, index) + text.slice(index + 1);
    }
  }
  return text;
}

function findCaret(text: string, charactersBefore: number) {
  let found = 0;
  for (let index = 0; index < text.length; index++) {
    if (!toContent(text.charAt(index))) continue;
    if (charactersBefore === 0) return index;
    found++;
    if (found === charactersBefore) return index + 1;
  }
  return text.length;
}

// O cursor fica depois do mesmo caractere, não na mesma posição: a máscara muda a pontuação.
export function toMaskEdit({
  text,
  caret,
  previousText,
  inputType,
  mask,
}: IMaskEditInput): IMaskEdit {
  let before = text.slice(0, caret);
  let after = text.slice(caret);
  let maskedText = mask(text);

  // Apagou só a pontuação, e a máscara a devolveu: sem isto, a tecla não faria nada.
  if (DELETE_INPUT_PATTERN.test(inputType) && maskedText === previousText) {
    if (DELETE_FORWARD_PATTERN.test(inputType)) {
      after = removeFirstCharacter(after);
    } else {
      before = removeLastCharacter(before);
    }
    maskedText = mask(before + after);
  }
  if (!after) return { text: maskedText, caret: maskedText.length };

  const content = toContent(maskedText);
  const contentBefore = toContent(before);
  let charactersBefore = contentBefore.length;
  // A máscara pode tirar o começo, como o +55: aí só o que vem depois do cursor serve de conta.
  if (!content.startsWith(contentBefore)) {
    charactersBefore = Math.max(content.length - toContent(after).length, 0);
  }
  return { text: maskedText, caret: findCaret(maskedText, charactersBefore) };
}

// O preenchimento automático pode disparar um Event comum, sem estes campos.
export function readInputDetails(event: Event): IInputDetails {
  const details: IInputDetails = { inputType: "", isComposing: false };
  if ("inputType" in event) details.inputType = String(event.inputType);
  if ("isComposing" in event) details.isComposing = event.isComposing === true;
  return details;
}

export function readCaret(input: HTMLInputElement) {
  // type="email" não informa o cursor.
  if (input.selectionStart === null) return input.value.length;
  return input.selectionStart;
}

// Grava antes do React: ele não reescreve valor igual, e o cursor não vai para o fim.
export function writeInput(
  input: HTMLInputElement,
  { text, caret }: IMaskEdit,
) {
  if (input.value === text) return;
  input.value = text;
  if (input.selectionStart === null || !input.matches(":focus")) return;
  input.setSelectionRange(caret, caret);
}
