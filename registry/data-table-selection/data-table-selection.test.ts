import { describe, expect, it } from "vitest";

import { BULK_ERROR_TEXT } from "./data-table-selection.constant";
import {
  getPageCheckState,
  runBulkAction,
  toCountText,
  toFailureText,
  toggleIds,
  toPageLabel,
} from "./data-table-selection.util";

describe("toggleIds", () => {
  it("marcar a página soma ao que já estava marcado, sem repetir", () => {
    expect(toggleIds(["a", "b"], ["b", "c"], true)).toEqual(["a", "b", "c"]);
  });

  it("desmarcar a página não mexe nas outras", () => {
    expect(toggleIds(["a", "b", "c"], ["b", "c"], false)).toEqual(["a"]);
  });
});

describe("getPageCheckState", () => {
  it("olha só para a página", () => {
    expect(getPageCheckState(["a", "b"], ["a", "b"])).toBe(true);
    expect(getPageCheckState(["a", "z"], ["a", "b"])).toBe("indeterminate");
    expect(getPageCheckState(["z"], ["a", "b"])).toBe(false);
    expect(getPageCheckState(["z"], [])).toBe(false);
  });
});

describe("runBulkAction", () => {
  const ids = ["a", "b"];

  it("terminou: todas saem da seleção", async () => {
    await expect(runBulkAction(async () => {}, ids)).resolves.toEqual({
      doneIds: ids,
      text: "",
    });
  });

  it("falha parcial: só sai o que deu certo", async () => {
    const run = async () => ({ failedIds: ["b"] });
    await expect(runBulkAction(run, ids)).resolves.toEqual({
      doneIds: ["a"],
      text: "1 linha não foi concluída e continua marcada.",
    });
  });

  it("null e objeto sem failedIds, vindos de um cliente HTTP sem tipo, são sucesso", async () => {
    const outcome = { doneIds: ids, text: "" };
    const deleted: object = { deleted: 2 };
    for (const answer of [null, undefined, true, deleted]) {
      const run = async () => answer as null;
      await expect(runBulkAction(run, ids)).resolves.toEqual(outcome);
    }
  });

  it("a contagem da falha é só do que foi enviado, sem repetir", async () => {
    const run = async () => ({ failedIds: ["b", "b", "outro"] });
    await expect(runBulkAction(run, ids)).resolves.toEqual({
      doneIds: ["a"],
      text: "1 linha não foi concluída e continua marcada.",
    });
  });

  it("falha que não bate com nenhum id enviado não vira sucesso", async () => {
    const failedIds = [1, 2] as unknown as string[];
    await expect(
      runBulkAction(async () => ({ failedIds }), ["1", "2"]),
    ).resolves.toEqual({ doneIds: [], text: BULK_ERROR_TEXT });
  });

  it("desistir não tira nada e não é erro", async () => {
    await expect(runBulkAction(async () => false, ids)).resolves.toEqual({
      doneIds: [],
      text: "",
    });
  });

  it("falha, inclusive antes da promessa, não tira nada", async () => {
    const outcome = { doneIds: [], text: BULK_ERROR_TEXT };
    const rejectRun = () => Promise.reject(new Error("falha"));
    const throwRun = () => {
      throw new Error("falha");
    };
    await expect(runBulkAction(rejectRun, ids)).resolves.toEqual(outcome);
    await expect(runBulkAction(throwRun, ids)).resolves.toEqual(outcome);
  });

  it("redirect() do Next.js passa adiante", async () => {
    const redirect = Object.assign(new Error("NEXT_REDIRECT"), {
      digest: "NEXT_REDIRECT;push;/pedidos;307;",
    });
    await expect(
      runBulkAction(() => Promise.reject(redirect), ids),
    ).rejects.toBe(redirect);
  });
});

describe("textos", () => {
  it("singular, plural e zero", () => {
    expect(toCountText(0)).toBe("Nenhuma linha marcada");
    expect(toCountText(1)).toBe("1 linha marcada, somando todas as páginas");
    expect(toCountText(12)).toBe(
      "12 linhas marcadas, somando todas as páginas",
    );
    expect(toPageLabel(0)).toBe("Nenhuma linha desta página pode ser marcada");
    expect(toPageLabel(1)).toBe("Marcar a linha desta página");
    expect(toPageLabel(10)).toBe("Marcar as 10 linhas desta página");
    expect(toFailureText(0)).toBe("");
    expect(toFailureText(1)).toBe(
      "1 linha não foi concluída e continua marcada.",
    );
    expect(toFailureText(2)).toBe(
      "2 linhas não foram concluídas e continuam marcadas.",
    );
  });
});
