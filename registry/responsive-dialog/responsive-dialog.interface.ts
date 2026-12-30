import type { ComponentProps, ReactNode } from "react";

import type { DialogContent } from "@/components/ui/dialog";

// ui-registry: responsive-dialog v0.6.1
export type DialogContentProps = ComponentProps<typeof DialogContent>;

export interface IResponsiveDialogProps extends Pick<
  DialogContentProps,
  "onOpenAutoFocus" | "onCloseAutoFocus"
> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
}
