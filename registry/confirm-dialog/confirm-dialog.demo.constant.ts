import type { IConfirmOptions } from "@/lib/confirm.interface";

export const ACTION_DELAY_MS = 700;
// Maior que a animação de saída do dialog: a linha ainda está na tela quando ele fecha.
export const LIST_DELAY_MS = 1200;

export const PUBLISH_OPTIONS: IConfirmOptions = {
  title: "Publicar a lista?",
  description: "Quem tem o link passa a ver a lista.",
  confirmText: "Publicar",
};

export const DELETE_OPTIONS: IConfirmOptions = {
  title: "Excluir o pedido PED-1048?",
  description: "Esta ação não pode ser desfeita.",
  confirmText: "Excluir",
  destructive: true,
};

export const ARCHIVE_OPTIONS: IConfirmOptions = {
  title: "Arquivar também as notas?",
  description: "Elas saem da busca.",
  confirmText: "Arquivar",
};
