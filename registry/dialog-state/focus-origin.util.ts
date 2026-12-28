const MENU_SELECTOR = '[role="menu"]';
const DIALOG_SELECTOR = '[role="dialog"], [role="alertdialog"]';

// ui-registry: dialog-state v0.5.0
// O elemento que deve receber o foco quando o dialog que vai abrir fechar.
export function findFocusOrigin() {
  let element = document.activeElement;
  let menu = element?.closest(MENU_SELECTOR);
  // O item de menu some junto com o menu: quem fica na tela é o botão que o abriu.
  while (menu) {
    const triggerId = menu.getAttribute("aria-labelledby");
    element = triggerId ? document.getElementById(triggerId) : null;
    menu = element?.closest(MENU_SELECTOR);
  }
  if (!(element instanceof HTMLElement)) return null;
  if (element === document.body) return null;
  return element;
}

export const isInsideDialog = (element: Element | null) =>
  Boolean(element?.closest(DIALOG_SELECTOR));

const hasFocusElsewhere = (origin: HTMLElement | null) => {
  const element = document.activeElement;
  if (!element || element === document.body) return false;
  if (element.matches(DIALOG_SELECTOR)) return false;
  // Quem abriu está em um dialog, e o foco, atrás dele: foi o menu que devolveu ao botão dele, e não a tela.
  return !origin || !isInsideDialog(origin) || isInsideDialog(element);
};

// Sem DialogTrigger, o Radix devolve o foco para o body. Aqui ele vai para quem abriu.
export function restoreFocus(event: Event, origin: HTMLElement | null) {
  // A tela já escolheu o destino, como o título depois de excluir: quem abriu não toma o lugar dele.
  if (hasFocusElsewhere(origin)) {
    event.preventDefault();
    return;
  }
  if (!origin?.isConnected) return;
  event.preventDefault();
  origin.focus();
}
