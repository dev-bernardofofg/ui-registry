import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

import type { UseThemeProps } from "next-themes";
import { createElement, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getThemeMode, setThemeMode, subscribeThemeMode } from "./theme-mode";
import { DARK_QUERY, THEME_KEY, THEME_SCRIPT } from "./theme-mode.constant";
import type { IFakeMedia, IFakeRoot } from "./theme-toggle.demo.interface";
import type { IThemeToggleProps } from "./theme-toggle.interface";
import { useThemeMode } from "./use-theme-mode";

const item = JSON.parse(
  readFileSync(new URL("./item.json", import.meta.url), "utf8"),
);
const docs: string = item.docs.join("\n");

let entries: Map<string, string>;
let isBlocked: boolean;
let systemTheme: IFakeMedia;
let page: EventTarget;
let root: IFakeRoot;

beforeEach(() => {
  entries = new Map();
  isBlocked = false;
  systemTheme = Object.assign(new EventTarget(), { matches: false });
  root = { style: { colorScheme: "" }, isDark: false };
  const localStorage = {
    getItem: (key: string) => entries.get(key) || null,
    setItem: (key: string, value: string) => {
      if (isBlocked) throw new Error("SecurityError");
      entries.set(key, value);
    },
  };
  const matchMedia = () => systemTheme;
  page = Object.assign(new EventTarget(), { localStorage, matchMedia });
  vi.stubGlobal("window", page);
  vi.stubGlobal("localStorage", localStorage);
  vi.stubGlobal("matchMedia", matchMedia);
  vi.stubGlobal("addEventListener", page.addEventListener.bind(page));
  vi.stubGlobal("document", {
    documentElement: {
      style: root.style,
      classList: {
        toggle: (_name: string, isDark: boolean) => {
          root.isDark = isDark;
        },
      },
    },
  });
});
afterEach(() => vi.unstubAllGlobals());

function changeSystem(isDark: boolean) {
  systemTheme.matches = isDark;
  systemTheme.dispatchEvent(new Event("change"));
}

describe("tema guardado", () => {
  it("sem nada, ou com valor de outro programa, é o do sistema", () => {
    expect(getThemeMode()).toBe("system");
    entries.set(THEME_KEY, "sepia");
    expect(getThemeMode()).toBe("system");
  });

  it("guarda, aplica e avisa", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeThemeMode(listener);
    setThemeMode("dark");
    expect(entries.get(THEME_KEY)).toBe("dark");
    expect(root).toMatchObject({
      isDark: true,
      style: { colorScheme: "dark" },
    });
    expect(listener).toHaveBeenCalledOnce();
    unsubscribe();
  });

  it("com o armazenamento bloqueado, a escolha vale nesta página", () => {
    isBlocked = true;
    setThemeMode("dark");
    expect(getThemeMode()).toBe("dark");
    expect(root.isDark).toBe(true);
    isBlocked = false;
    setThemeMode("system");
    expect(getThemeMode()).toBe("system");
  });

  it("sem o script do head, aplica o tema guardado ao montar", () => {
    entries.set(THEME_KEY, "dark");
    const unsubscribe = subscribeThemeMode(() => {});
    expect(root.isDark).toBe(true);
    unsubscribe();
  });

  it("sistema acompanha a mudança, e a escolha fixa, não", () => {
    const unsubscribe = subscribeThemeMode(() => {});
    setThemeMode("system");
    changeSystem(true);
    expect(root.isDark).toBe(true);
    setThemeMode("light");
    changeSystem(false);
    changeSystem(true);
    expect(root.isDark).toBe(false);
    unsubscribe();
  });
});

// O vitest roda sem o React Compiler, como parte dos projetos que instalam o item.
it("o hook devolve o mesmo objeto enquanto o tema não muda", () => {
  const renders: unknown[] = [];
  function Probe() {
    const [count, setCount] = useState(0);
    renders.push(useThemeMode());
    if (count < 2) setCount(count + 1);
    return null;
  }
  renderToStaticMarkup(createElement(Probe));
  expect(renders).toHaveLength(3);
  expect(renders[2]).toBe(renders[0]);
});

describe("script do head", () => {
  const runScript = () => new Function(THEME_SCRIPT)();

  it.each([
    ["dark", false, true],
    ["light", true, false],
    ["system", true, true],
    ["sepia", true, true],
    ["", false, false],
  ])(
    "guardado %s, sistema escuro %s: escuro %s",
    (stored, isSystemDark, isDark) => {
      entries.set(THEME_KEY, stored);
      systemTheme.matches = isSystemDark;
      runScript();
      expect(root.isDark).toBe(isDark);
    },
  );

  it("segue o sistema sem nenhum componente na tela", () => {
    runScript();
    changeSystem(true);
    expect(root.isDark).toBe(true);
  });

  it("o hash do docs, para a CSP, é o do script", () => {
    const hash = createHash("sha256").update(THEME_SCRIPT).digest("base64");
    expect(docs).toContain(`sha256-${hash}`);
  });

  it("usa a mesma chave e a mesma consulta do código, e é igual ao do docs", () => {
    expect(THEME_SCRIPT).toContain(`getItem("${THEME_KEY}")`);
    expect(THEME_SCRIPT).toContain(`matchMedia("${DARK_QUERY}")`);
    expect(docs).toContain(`<script>${THEME_SCRIPT}</script>`);
  });
});

it("o setTheme do next-themes cabe no botão, conferido pelo tsc", () => {
  const toProps = ({ theme, setTheme }: UseThemeProps): IThemeToggleProps => ({
    theme,
    onThemeChange: setTheme,
  });
  expect(toProps).toBeDefined();
});
