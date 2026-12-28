import { isRedirect } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { getReturnPath, requireAuth } from "@/lib/router-guard";

function readRedirect(href: string, isAuthenticated = false) {
  const [pathname = ""] = href.split(/[?#]/);
  try {
    requireAuth({
      isAuthenticated,
      location: { pathname, href },
      loginPath: "/entrar",
    });
  } catch (error) {
    if (isRedirect(error)) return error.options;
    throw error;
  }
  return null;
}

describe("requireAuth", () => {
  it("com sessão, deixa passar", () => {
    expect(readRedirect("/pedidos", true)).toBeNull();
  });

  it("sem sessão, manda para o login com a página inteira", () => {
    expect(readRedirect("/pedidos?page=2&q=a%26b#item-9")).toMatchObject({
      href: "/entrar?returnTo=%2Fpedidos%3Fpage%3D2%26q%3Da%2526b%23item-9",
      replace: true,
    });
  });

  it.each(["/entrar", "/entrar/", "/entrar?returnTo=%2Fpedidos"])(
    "em %s não redireciona de novo",
    (href) => {
      expect(readRedirect(href)).toBeNull();
    },
  );
});

describe("getReturnPath", () => {
  const read = (value: unknown) =>
    getReturnPath(value, { loginPath: "/entrar", fallback: "/inicio" });

  it.each([
    "/pedidos",
    "/pedidos?page=2&q=a%26b#item-9",
    "/busca?url=https://site.test",
    "/entrar-em-contato",
    "/%2F%2Fsite.test",
  ])("aceita o caminho interno %s", (path) => {
    expect(read(path)).toBe(path);
  });

  it.each([
    "//site.test",
    "///site.test",
    "/\\site.test",
    "\\\\site.test",
    "/\t/site.test",
    "/\n/site.test",
    " //site.test",
    "/x/..//site.test",
    "/.//site.test",
    "https://site.test",
    "https:site.test",
    "HTTP://site.test/pedidos",
    "javascript:alert(1)",
    "java\nscript:alert(1)",
    "data:text/html,oi",
    "site.test",
    "pedidos",
    "",
    null,
    undefined,
    42,
    ["/pedidos"],
    { href: "/pedidos" },
  ])("recusa %j", (value) => {
    expect(read(value)).toBe("/inicio");
  });

  it.each(["/entrar", "/entrar/?returnTo=%2Fpedidos", "/entrar#a"])(
    "não volta para o próprio login: %s",
    (path) => {
      expect(read(path)).toBe("/inicio");
    },
  );

  it("sem fallback, vai para a raiz", () => {
    expect(getReturnPath(undefined, { loginPath: "/entrar" })).toBe("/");
  });
});
