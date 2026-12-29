"use client";

// ui-registry: responsive-dialog v0.6.0
import { XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { CLOSE_TEXT, CONTENT_CLASS } from "./responsive-dialog.constant";
import type {
  DialogContentProps,
  IResponsiveDialogProps,
} from "./responsive-dialog.interface";

export function ResponsiveDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  onOpenAutoFocus,
  onCloseAutoFocus,
}: IResponsiveDialogProps) {
  const contentProps: DialogContentProps = {};
  // Com a chave presente e undefined, o Radix não avisa que falta a descrição.
  if (!description) contentProps["aria-describedby"] = undefined;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        {...contentProps}
        showCloseButton={false}
        className={CONTENT_CLASS}
        onOpenAutoFocus={onOpenAutoFocus}
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <DialogHeader className="pr-8 text-left">
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {/* A margem negativa dá espaço ao contorno de foco, que a rolagem cortaria. */}
        <div className="-mx-2 min-w-0 overflow-y-auto px-2 py-1">
          {children}
        </div>
        <DialogClose asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute top-3 right-3"
          >
            <XIcon aria-hidden />
            <span className="sr-only">{CLOSE_TEXT}</span>
          </Button>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
