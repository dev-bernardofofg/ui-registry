import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  confirm,
  dismissConfirm,
  getConfirmState,
  onDialogClosed,
  settleConfirm,
  subscribeConfirm,
  toErrorMessage,
} from "./confirm";
import {
  ACTION_ERROR_MESSAGE,
  MISSING_DIALOG_MESSAGE,
} from "./confirm.constant";

const first = { title: "Primeira", description: "Texto" };
const second = { title: "Segunda", description: "Texto" };
const readTitle = () => getConfirmState().request?.options.title;
const answerCurrent = (isConfirmed: boolean) =>
  settleConfirm(getConfirmState().request, isConfirmed);
const finishExit = () => onDialogClosed(new Event("close"));

let unmount: () => void;

beforeEach(() => {
  vi.stubGlobal("document", { activeElement: null });
  vi.stubGlobal("HTMLElement", class {});
  unmount = subscribeConfirm(() => {});
});
afterEach(() => {
  unmount();
  vi.unstubAllGlobals();
});

describe("confirm", () => {
  it("sem <ConfirmDialog /> na tela, falha na hora, e não fica preso", async () => {
    unmount();
    await expect(confirm(first)).rejects.toThrow(MISSING_DIALOG_MESSAGE);
  });

  it("resolve com a resposta e guarda o texto até a saída acabar", async () => {
    const answer = confirm(first);
    answerCurrent(true);
    await expect(answer).resolves.toBe(true);
    expect(getConfirmState().isOpen).toBe(false);
    expect(readTitle()).toBe("Primeira");
    finishExit();
    expect(getConfirmState().request).toBeNull();
  });

  it("pedido durante outro espera a vez", async () => {
    const answers = [confirm(first), confirm(second)];
    expect(readTitle()).toBe("Primeira");
    answerCurrent(false);
    expect(readTitle()).toBe("Primeira");
    finishExit();
    expect(readTitle()).toBe("Segunda");
    answerCurrent(true);
    finishExit();
    await expect(Promise.all(answers)).resolves.toEqual([false, true]);
  });

  it("resposta repetida durante a saída não atinge o próximo", async () => {
    const answers = [confirm(first), confirm(second)];
    answerCurrent(true);
    answerCurrent(true);
    finishExit();
    expect(getConfirmState().isOpen).toBe(true);
    answerCurrent(false);
    finishExit();
    await expect(Promise.all(answers)).resolves.toEqual([true, false]);
  });

  it("componente que sai da tela responde false a todos", async () => {
    const answers = [confirm(first), confirm(second)];
    unmount();
    await expect(Promise.all(answers)).resolves.toEqual([false, false]);
    expect(getConfirmState().request).toBeNull();
  });
});

describe("dismissConfirm", () => {
  it("fecha a pergunta aberta e a que espera a vez, com false", async () => {
    const answers = [confirm(first), confirm(second)];
    dismissConfirm(second);
    dismissConfirm(first);
    await expect(Promise.all(answers)).resolves.toEqual([false, false]);
    finishExit();
    expect(getConfirmState().request).toBeNull();
  });

  it("não fecha a pergunta de outro, nem com o mesmo texto", async () => {
    const answer = confirm(first);
    dismissConfirm({ ...first });
    dismissConfirm(second);
    expect(getConfirmState().isOpen).toBe(true);
    answerCurrent(true);
    dismissConfirm(first);
    await expect(answer).resolves.toBe(true);
  });
});

describe("componente que sai e volta", () => {
  const remount = () => {
    unmount();
    unmount = subscribeConfirm(() => {});
  };

  it("ação de um pedido antigo não confirma o que está aberto agora", async () => {
    const oldAnswer = confirm(first);
    const { request: oldRequest } = getConfirmState();
    remount();
    const answer = confirm(second);
    settleConfirm(oldRequest, true);
    expect(getConfirmState().isOpen).toBe(true);
    settleConfirm(getConfirmState().request, false);
    await expect(Promise.all([oldAnswer, answer])).resolves.toEqual([
      false,
      false,
    ]);
  });

  it("o fechamento atrasado do antigo não apaga o que está aberto agora", () => {
    void confirm(first);
    remount();
    void confirm(second);
    finishExit();
    expect(readTitle()).toBe("Segunda");
    expect(getConfirmState().isOpen).toBe(true);
  });
});

describe("toErrorMessage", () => {
  const error = new Error("ECONNRESET");

  it("usa o texto do projeto", () => {
    expect(toErrorMessage(error, () => "Pedido já enviado")).toBe(
      "Pedido já enviado",
    );
  });

  it.each([
    ["ausente", undefined],
    ["que lança", () => Object(error).response.data.message],
    ["que devolve undefined", () => Object(error).response],
    ["que devolve lista", () => Object(["a", "b"])],
    ["que devolve vazio", () => ""],
  ])("%s: mostra a mensagem padrão", (_case, getErrorMessage) => {
    expect(toErrorMessage(error, getErrorMessage)).toBe(ACTION_ERROR_MESSAGE);
  });
});
