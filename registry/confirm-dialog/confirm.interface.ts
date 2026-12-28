export interface IConfirmOptions {
  title: string;
  description: string;
  destructive?: boolean;
  confirmText?: string;
  cancelText?: string;
  // Com ela, o dialog fica aberto e ocupado até terminar.
  action?: () => unknown;
  getErrorMessage?: (error: unknown) => string;
}

// ui-registry: confirm-dialog v0.4.0
export interface IConfirmRequest {
  options: IConfirmOptions;
  resolve: (isConfirmed: boolean) => void;
}

export interface IConfirmState {
  // Continua depois de fechar, até a animação de saída acabar.
  request: IConfirmRequest | null;
  isOpen: boolean;
  origin: HTMLElement | null;
}
