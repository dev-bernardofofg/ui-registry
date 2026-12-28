export interface IDialogStateValue<TData> {
  open: boolean;
  data: TData | undefined;
  contentKey: number;
}

// ui-registry: dialog-state v0.4.0
export interface IDialogState<TData> extends IDialogStateValue<TData> {
  openWith: (data?: TData) => void;
  close: () => void;
  onOpenChange: (open: boolean) => void;
  onCloseAutoFocus: (event: Event) => void;
}
