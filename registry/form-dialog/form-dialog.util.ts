import { FIRST_FIELD_SELECTOR } from "./form-dialog.constant";

// ui-registry: form-dialog v0.6.0
export function focusContent(event: Event) {
  event.preventDefault();
  const { currentTarget } = event;
  if (currentTarget instanceof HTMLElement) currentTarget.focus();
}

// O Radix só escolhe o campo quando o dialog abre. Aqui o formulário chegou depois, com o foco parado no
// dialog. Se ele já está em outro lugar, como no Fechar, foi a pessoa que o levou.
export function focusFirstField(form: HTMLFormElement | null) {
  const content = form?.closest('[role="dialog"]');
  if (!form || !content || document.activeElement !== content) return;
  const field = form.querySelector<HTMLElement>(FIRST_FIELD_SELECTOR);
  field?.focus();
  if (field instanceof HTMLInputElement) field.select();
}

export const isTypingKey = ({ key }: KeyboardEvent) =>
  key === "Enter" || key.length === 1;
