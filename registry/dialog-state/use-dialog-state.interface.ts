export interface IDialogStateValue<TData> {
  open: boolean;
  data: TData | undefined;
  contentKey: number;
  // O registro ainda não chegou: data está vazio.
  isLoading: boolean;
}

// ui-registry: dialog-state v0.4.0
export type DialogOpening<TData> = Pick<
  IDialogStateValue<TData>,
  "data" | "isLoading"
>;

export interface IDialogState<TData> extends IDialogStateValue<TData> {
  openWith: (data?: TData) => void;
  // Abre na hora, sem o dado, e o recebe quando a promise terminar. Se ela falhar, fecha.
  openLoading: (load: Promise<TData>) => void;
  // Para quando quem abriu vai sair da tela, como a linha de um registro que não existe mais.
  returnFocusTo: (elementId: string) => void;
  close: () => void;
  onOpenChange: (open: boolean) => void;
  onCloseAutoFocus: (event: Event) => void;
}
