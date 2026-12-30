import { findFocusOrigin, restoreFocus } from "@/lib/focus-origin.util";

import {
  ACTION_ERROR_MESSAGE,
  CLOSED_STATE,
  MISSING_DIALOG_MESSAGE,
} from "./confirm.constant";
import type {
  IConfirmOptions,
  IConfirmRequest,
  IConfirmState,
} from "./confirm.interface";

// ui-registry: confirm-dialog v0.6.1
const queue: IConfirmRequest[] = [];
const listeners = new Set<() => void>();
let state = CLOSED_STATE;

function setState(next: IConfirmState) {
  state = next;
  listeners.forEach((listener) => listener());
}

function showNext() {
  const request = queue.shift();
  if (!request) {
    setState(CLOSED_STATE);
    return;
  }
  setState({ request, isOpen: true, origin: findFocusOrigin() });
}

function cancelAll() {
  state.request?.resolve(false);
  queue.forEach((request) => request.resolve(false));
  queue.length = 0;
  state = CLOSED_STATE;
}

export function confirm(options: IConfirmOptions) {
  return new Promise<boolean>((resolve, reject) => {
    if (listeners.size === 0) {
      reject(new Error(MISSING_DIALOG_MESSAGE));
      return;
    }
    queue.push({ options, resolve });
    // Pedido feito com outro na tela espera a vez. O onDialogClosed abre o próximo.
    if (!state.request) showNext();
  });
}

// Recebe o pedido: a ação de um componente que já saiu da tela não pode responder pelo de agora.
export function settleConfirm(
  request: IConfirmRequest | null,
  isConfirmed: boolean,
) {
  if (!request || !state.isOpen || state.request !== request) return;
  request.resolve(isConfirmed);
  setState({ ...state, isOpen: false });
}

// Quem perguntou saiu da tela: a pergunta dele fecha ou sai da fila, com false. É achada pelo objeto
// passado ao confirm, e não pelo texto: constante compartilhada fecharia a pergunta de outro.
export function dismissConfirm(options: IConfirmOptions) {
  const index = queue.findIndex((request) => request.options === options);
  if (index >= 0) queue.splice(index, 1)[0]?.resolve(false);
  if (state.request?.options === options) settleConfirm(state.request, false);
}

// Roda quando o conteúdo saiu da tela, depois da animação.
export function onDialogClosed(event: Event) {
  // O componente saiu e voltou durante a animação, e outro pedido já está aberto.
  if (state.isOpen) return;
  restoreFocus(event, state.origin);
  showNext();
}

// getErrorMessage lê erro de formato desconhecido: pode lançar ou devolver lista, como a do NestJS.
export function toErrorMessage(
  error: unknown,
  getErrorMessage: IConfirmOptions["getErrorMessage"],
) {
  if (!getErrorMessage) return ACTION_ERROR_MESSAGE;
  try {
    const message: unknown = getErrorMessage(error);
    if (typeof message === "string" && message) return message;
  } catch {
    return ACTION_ERROR_MESSAGE;
  }
  return ACTION_ERROR_MESSAGE;
}

export function subscribeConfirm(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    // Sem o componente na tela, ninguém responderia, e o await ficaria preso.
    if (listeners.size === 0) cancelAll();
  };
}

export const getConfirmState = () => state;
export const getServerConfirmState = () => CLOSED_STATE;
