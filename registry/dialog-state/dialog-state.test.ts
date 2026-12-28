import { createElement, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { findFocusOrigin, restoreFocus } from "./focus-origin.util";
import { useDialogState } from "./use-dialog-state";
import type { IDialogState } from "./use-dialog-state.interface";

class FakeElement {
  id: string;
  menu: FakeElement | null;
  dialog: FakeElement | null = null;
  labelledBy: string | null;
  isConnected = true;
  isDialog = false;
  focus = vi.fn();

  constructor(
    id: string,
    menu: FakeElement | null = null,
    labelledBy: string | null = null,
  ) {
    this.id = id;
    this.menu = menu;
    this.labelledBy = labelledBy;
  }

  matches() {
    return this.isDialog;
  }

  closest(selector: string) {
    if (selector.includes("dialog")) return this.dialog;
    return this.menu;
  }

  getAttribute() {
    return this.labelledBy;
  }
}

const body = new FakeElement("body");
const trigger = new FakeElement("trigger");
const menu = new FakeElement("menu", null, "trigger");
const subTrigger = new FakeElement("sub-trigger", menu);
const subMenu = new FakeElement("sub-menu", null, "sub-trigger");
const unnamedMenu = new FakeElement("context-menu");
const elements = [body, trigger, menu, subTrigger, subMenu, unnamedMenu];

function setActive(element: FakeElement | null) {
  vi.stubGlobal("document", {
    body,
    activeElement: element,
    getElementById: (id: string) =>
      elements.find((entry) => entry.id === id) || null,
  });
}

beforeEach(() => vi.stubGlobal("HTMLElement", FakeElement));
afterEach(() => vi.unstubAllGlobals());

describe("findFocusOrigin", () => {
  it("é o elemento com foco", () => {
    setActive(trigger);
    expect(findFocusOrigin()).toBe(trigger);
  });

  it("em item de menu ou de submenu, é o botão do primeiro menu", () => {
    setActive(new FakeElement("item", menu));
    expect(findFocusOrigin()).toBe(trigger);
    setActive(new FakeElement("sub-item", subMenu));
    expect(findFocusOrigin()).toBe(trigger);
  });

  it("sem foco, no body ou em menu sem botão, não há origem", () => {
    for (const element of [null, body, new FakeElement("item", unnamedMenu)]) {
      setActive(element);
      expect(findFocusOrigin()).toBeNull();
    }
  });
});

describe("restoreFocus", () => {
  beforeEach(() => setActive(body));

  it("foco que a tela já levou para fora do dialog fica onde está", () => {
    const origin = new FakeElement("origin");
    const event = new Event("close", { cancelable: true });
    setActive(new FakeElement("title"));
    restoreFocus(event, Object(origin));
    expect(origin.focus).not.toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(true);
  });

  it("foco parado no próprio dialog, ou no de trás, volta para a origem", () => {
    const origin = new FakeElement("origin");
    const dialog = new FakeElement("dialog");
    dialog.isDialog = true;
    setActive(dialog);
    restoreFocus(new Event("close"), Object(origin));
    expect(origin.focus).toHaveBeenCalledOnce();
  });

  it("origem dentro de um dialog: foco que ficou atrás dele volta para ela", () => {
    const dialog = new FakeElement("dialog");
    const origin = new FakeElement("cancel");
    origin.dialog = dialog;
    setActive(new FakeElement("row-button"));
    restoreFocus(new Event("close"), Object(origin));
    expect(origin.focus).toHaveBeenCalledOnce();

    // Outro campo do mesmo dialog é escolha da tela.
    const field = new FakeElement("field");
    field.dialog = dialog;
    setActive(field);
    restoreFocus(new Event("close"), Object(origin));
    expect(origin.focus).toHaveBeenCalledOnce();
  });

  it("foca a origem e segura o foco do Radix", () => {
    const origin = new FakeElement("origin");
    const event = new Event("close", { cancelable: true });
    restoreFocus(event, Object(origin));
    expect(origin.focus).toHaveBeenCalledOnce();
    expect(event.defaultPrevented).toBe(true);
  });

  it("origem que saiu da tela não segura nada", () => {
    const origin = new FakeElement("origin");
    origin.isConnected = false;
    const event = new Event("close", { cancelable: true });
    restoreFocus(event, Object(origin));
    restoreFocus(event, null);
    expect(event.defaultPrevented).toBe(false);
  });
});

describe("useDialogState", () => {
  // O vitest roda sem o React Compiler, como parte dos projetos que instalam o item.
  it("as funções são as mesmas a cada renderização, para usar em useEffect", () => {
    const renders: IDialogState<string>[] = [];
    function Probe() {
      const [count, setCount] = useState(0);
      renders.push(useDialogState<string>());
      if (count < 2) setCount(count + 1);
      return null;
    }
    renderToStaticMarkup(createElement(Probe));
    const [first, , last] = renders;
    expect(renders).toHaveLength(3);
    expect(last).toBe(first);
    expect(last?.openWith).toBe(first?.openWith);
  });
});
