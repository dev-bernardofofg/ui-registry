import { createElement, useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useDownloadFile } from "@/hooks/use-download-file";
import { downloadFile } from "@/lib/download-file";
import { readDisposition, readFileName } from "@/lib/download-file.util";

// O fetch entrega cada byte do cabeçalho como um caractere.
const toHeaderText = (text: string) =>
  String.fromCharCode(...new TextEncoder().encode(text));

describe("readFileName", () => {
  it.each([
    ['attachment; filename="relatorio.pdf"', "relatorio.pdf"],
    ["attachment; filename=relatorio.pdf", "relatorio.pdf"],
    ["attachment; filename=relatorio.pdf; size=10", "relatorio.pdf"],
    [
      "attachment; filename=\"relatorio.pdf\"; filename*=UTF-8''relat%C3%B3rio%20final.pdf",
      "relatório final.pdf",
    ],
    [
      "attachment; filename*=UTF-8''a%C3%A7%C3%A3o.csv; filename=\"acao.csv\"",
      "ação.csv",
    ],
    ["attachment; filename*=iso-8859-1'pt'relat%F3rio.pdf", "relatório.pdf"],
    // Quebrado: cai no filename comum.
    ["attachment; filename*=UTF-8''%E0%A4; filename=ok.pdf", "ok.pdf"],
    [toHeaderText('attachment; filename="relatório.pdf"'), "relatório.pdf"],
    ['attachment; filename="relat\u00f3rio.pdf"', "relatório.pdf"],
    ['attachment; filename="relat%C3%B3rio.pdf"', "relatório.pdf"],
    ['attachment; filename="100%.pdf"', "100%.pdf"],
    ['attachment; filename="a; b.pdf"', "a; b.pdf"],
    ['attachment; filename="\\"a\\".pdf"', '"a".pdf'],
    ['attachment; filename="../../etc/passwd"', "passwd"],
    ['attachment; filename=".."', ""],
    ['attachment; filename=""', ""],
    // O segundo nome está dentro do texto do primeiro.
    [
      "attachment; filename=\"a; filename*=UTF-8''evil.exe\"",
      "a; filename*=UTF-8''evil.exe",
    ],
    ["attachment; filename*=\"UTF-8''a%20b.pdf\"", "a b.pdf"],
    [`attachment; filename="nota.pdf${" ".repeat(60)}.exe"`, "nota.pdf .exe"],
    ['attachment; filename="nota\u202efdp.exe"', "notafdp.exe"],
    ['attachment; filename="no\u0007ta\t1.pdf"', "nota 1.pdf"],
    ["attachment", ""],
    ["", ""],
  ])("%s", (disposition, expected) => {
    expect(readFileName(disposition)).toBe(expected);
  });
});

it("readDisposition lê Headers e objeto do axios", () => {
  const headers = { "content-disposition": "attachment" };
  expect(readDisposition(new Headers(headers))).toBe("attachment");
  expect(readDisposition(headers)).toBe("attachment");
  expect(readDisposition(new Headers())).toBe("");
  expect(readDisposition(undefined)).toBe("");
});

describe("downloadFile", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  function setup() {
    vi.useFakeTimers();
    const link = { href: "", download: "", click: vi.fn(), remove: vi.fn() };
    vi.stubGlobal("document", {
      createElement: () => link,
      body: { append: vi.fn() },
    });
    const revoke = vi.spyOn(URL, "revokeObjectURL");
    return { link, revoke };
  }

  it("libera a URL só bem depois do clique", async () => {
    const { link, revoke } = setup();
    await downloadFile({
      request: async () => new Response("a;b"),
      fallbackName: "dados.csv",
    });
    expect(link).toMatchObject({ download: "dados.csv" });
    expect(link.click).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(30_000);
    expect(revoke).not.toHaveBeenCalled();
    vi.advanceTimersByTime(10_000);
    expect(revoke).toHaveBeenCalledWith(link.href);
  });

  const BODY = { message: "Período sem dados", errors: { from: "Inválido" } };
  const EXPECTED = {
    name: "ApiError",
    status: 422,
    message: "Período sem dados",
    fieldErrors: { from: "Inválido" },
  };

  it("lê o JSON do erro, com fetch e dentro do blob do axios", async () => {
    const { link } = setup();
    const fallbackName = "x.pdf";
    await expect(
      downloadFile({
        request: async () => Response.json(BODY, { status: 422 }),
        fallbackName,
      }),
    ).rejects.toMatchObject(EXPECTED);

    const data = new Blob([JSON.stringify(BODY)], { type: "application/json" });
    const axiosError = Object.assign(new Error("Request failed"), {
      isAxiosError: true,
      response: { status: 422, data },
    });
    await expect(
      downloadFile({ request: () => Promise.reject(axiosError), fallbackName }),
    ).rejects.toMatchObject(EXPECTED);
    expect(link.click).not.toHaveBeenCalled();
  });

  it("página ou JSON com status 200 não vira relatorio.pdf", async () => {
    const { link } = setup();
    const fallbackName = "relatorio.pdf";
    const save = (response: Response, name = fallbackName) =>
      downloadFile({ request: async () => response, fallbackName: name });
    const html = { headers: { "Content-Type": "text/html; charset=utf-8" } };

    await expect(
      save(new Response("<html>login</html>", html)),
    ).rejects.toMatchObject({ name: "ApiError", status: 200 });
    await expect(
      save(Response.json({ success: false, message: "Período sem dados" })),
    ).rejects.toMatchObject({ status: 200, message: "Período sem dados" });
    await expect(save(Response.json({ success: false }))).rejects.toMatchObject(
      { message: expect.stringContaining("no lugar do arquivo") },
    );
    expect(link.click).not.toHaveBeenCalled();

    // O arquivo é mesmo desse tipo, pelo nome ou porque a API diz que é anexo.
    await save(Response.json({ a: 1 }), "dados.json");
    await save(Response.json({ a: 1 }), "mapa.geojson");
    await save(new Response("<html></html>", html), "pagina.HTML");
    const headers = { "Content-Disposition": "attachment; filename=x.har" };
    await save(Response.json({ a: 1 }, { headers }));
    expect(link.click).toHaveBeenCalledTimes(4);
  });

  it("axios sem responseType blob diz o que falta", async () => {
    setup();
    const data: Blob = JSON.parse('"%PDF"');
    await expect(
      downloadFile({
        request: async () => ({ status: 200, data, headers: {} }),
        fallbackName: "x.pdf",
      }),
    ).rejects.toMatchObject({
      name: "ApiError",
      message: expect.stringContaining('responseType: "blob"'),
    });
  });

  it("arquivo vazio é erro, e cancelamento passa como veio", async () => {
    const { link } = setup();
    const fallbackName = "x.pdf";
    await expect(
      downloadFile({
        request: async () => new Response(null, { status: 204 }),
        fallbackName,
      }),
    ).rejects.toMatchObject({ status: 204 });
    const reason = new DOMException("x", "AbortError");
    await expect(
      downloadFile({ request: () => Promise.reject(reason), fallbackName }),
    ).rejects.toBe(reason);
    expect(link.click).not.toHaveBeenCalled();
  });
});

it("download é a mesma função em toda renderização", () => {
  const seen = new Set<unknown>();
  function Screen() {
    const [count, setCount] = useState(0);
    seen.add(useDownloadFile().download);
    if (count < 2) setCount(count + 1);
    return null;
  }
  renderToString(createElement(Screen));
  expect(seen.size).toBe(1);
});
