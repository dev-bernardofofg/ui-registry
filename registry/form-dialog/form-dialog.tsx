"use client";

// ui-registry: form-dialog v0.5.0
import { useEffect, useRef, useState } from "react";
import type { Control, FieldValues } from "react-hook-form";

import { ResponsiveDialog } from "@/components/responsive-dialog/responsive-dialog";
import { confirm } from "@/lib/confirm";

import { DISCARD_OPTIONS } from "./form-dialog.constant";
import type { IFormDialogProps } from "./form-dialog.interface";
import { focusContent } from "./form-dialog.util";
import { FormDialogBody } from "./form-dialog-body";
import { FormDialogLoading } from "./form-dialog-loading";

export function FormDialog<TInput extends FieldValues, TOutput>({
  dialog,
  title,
  description,
  ...bodyProps
}: IFormDialogProps<TInput, TOutput>) {
  const controlRef = useRef<Control<TInput, unknown, TOutput>>(null);
  const isAskingRef = useRef(false);

  const [savedKey, setSavedKey] = useState<number>();
  const [typedKey, setTypedKey] = useState<number>();
  const { open, close, contentKey, isLoading } = dialog;

  // Fecha só a abertura que salvou: o onSubmit pode ter aberto o próximo registro, e a resposta de
  // um pode chegar com outro na tela. No efeito, contentKey já é o da última abertura.
  useEffect(() => {
    if (open && savedKey === contentKey) close();
  }, [open, savedKey, contentKey, close]);

  const askToDiscard = async () => {
    if (isAskingRef.current) return;
    isAskingRef.current = true;
    const control = controlRef.current;
    try {
      const isConfirmed = await confirm(DISCARD_OPTIONS);
      // Outro registro pode ter aberto com a pergunta na tela.
      if (isConfirmed && controlRef.current === control) close();
    } finally {
      isAskingRef.current = false;
    }
  };

  // Esc, clique fora, Fechar e Cancelar chegam aqui. Salvar não.
  const requestClose = () => {
    const control = controlRef.current;
    // Lido na hora: ninguém nesta tela assina o isDirty, e sem assinatura ele não atualiza.
    if (control?._formState.isSubmitting) return;
    if (control?._getDirty()) void askToDiscard();
    else close();
  };

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={requestClose}
      title={title}
      description={description}
      // Sem campo ainda, o foco iria para o Fechar: um Enter a mais fecharia o dialog.
      onOpenAutoFocus={isLoading ? focusContent : undefined}
      onCloseAutoFocus={dialog.onCloseAutoFocus}
    >
      {isLoading ? (
        <FormDialogLoading onType={() => setTypedKey(contentKey)} />
      ) : (
        <FormDialogBody
          {...bodyProps}
          // Sem a key, abrir outro registro durante a saída mostraria os dados do anterior.
          key={contentKey}
          ref={controlRef}
          // Quem já digita não olha para cá: no campo, o texto trocaria o nome, e o Enter salvaria.
          canTakeFocus={typedKey !== contentKey}
          onCancel={requestClose}
          onSaved={() => setSavedKey(contentKey)}
        />
      )}
    </ResponsiveDialog>
  );
}
