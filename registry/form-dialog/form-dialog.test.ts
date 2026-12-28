import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  focusContent,
  focusFirstField,
  isTypingKey,
} from "@/components/form/form-dialog.util";

class FakeElement {
  focus = vi.fn();
}

class FakeInput extends FakeElement {
  select = vi.fn();
}

const content = new FakeElement();

const createForm = (field: FakeElement | null) =>
  Object({ closest: () => content, querySelector: () => field });

const setActive = (activeElement: unknown) =>
  vi.stubGlobal("document", { activeElement });

beforeEach(() => {
  vi.stubGlobal("HTMLElement", FakeElement);
  vi.stubGlobal("HTMLInputElement", FakeInput);
});
afterEach(() => vi.unstubAllGlobals());

describe("focusFirstField", () => {
  it("com o foco parado no dialog, vai ao primeiro campo e seleciona o texto", () => {
    const field = new FakeInput();
    setActive(content);
    focusFirstField(createForm(field));
    expect(field.focus).toHaveBeenCalledOnce();
    expect(field.select).toHaveBeenCalledOnce();
  });

  it("campo que não é de texto só recebe o foco", () => {
    const field = new FakeElement();
    setActive(content);
    focusFirstField(createForm(field));
    expect(field.focus).toHaveBeenCalledOnce();
  });

  it("foco em outro lugar fica onde está", () => {
    const field = new FakeInput();
    setActive(new FakeElement());
    focusFirstField(createForm(field));
    expect(field.focus).not.toHaveBeenCalled();
  });

  it("sem formulário ou sem campo, não faz nada", () => {
    setActive(content);
    expect(() => focusFirstField(null)).not.toThrow();
    expect(() => focusFirstField(createForm(null))).not.toThrow();
  });
});

it("focusContent segura o foco do Radix e o leva ao dialog", () => {
  const element = new FakeElement();
  const preventDefault = vi.fn();
  focusContent(Object({ currentTarget: element, preventDefault }));
  expect(preventDefault).toHaveBeenCalledOnce();
  expect(element.focus).toHaveBeenCalledOnce();
});

it("isTypingKey: texto e Enter contam, Tab, Esc e setas não", () => {
  const keys = ["a", "1", " ", "Enter", "Tab", "Escape", "ArrowDown", "Shift"];
  expect(keys.filter((key) => isTypingKey(Object({ key })))).toEqual([
    "a",
    "1",
    " ",
    "Enter",
  ]);
});
