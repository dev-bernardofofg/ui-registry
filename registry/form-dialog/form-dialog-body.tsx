"use client";

// ui-registry: form-dialog v0.5.0
import { zodResolver } from "@hookform/resolvers/zod";
import {
  type SyntheticEvent,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import { type FieldValues, FormProvider, useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { applyServerErrors } from "@/lib/form-server-errors";

import type { IFormDialogBodyProps } from "./form-dialog.interface";
import { focusFirstField } from "./form-dialog.util";
import { toUncoveredErrors } from "@/components/form/form-error-summary.util";
import { FormSubmitButton } from "@/components/form/form-submit-button";

export function FormDialogBody<TInput extends FieldValues, TOutput>({
  ref,
  schema,
  defaultValues,
  onSubmit,
  fields,
  submitLabel = "Salvar",
  canTakeFocus,
  onCancel,
  onSaved,
  children,
}: IFormDialogBodyProps<TInput, TOutput>) {
  // Há versão do React Hook Form que muda `errors` sem trocar o objeto, e o React Compiler
  // guardaria a lista de erros antiga.
  "use no memo";

  const form = useForm({ resolver: zodResolver(schema), defaultValues });
  const {
    control,
    setError,
    getValues,
    handleSubmit,
    formState: { errors },
  } = form;
  const isSavedRef = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  useImperativeHandle(ref, () => control, [control]);
  useEffect(() => {
    if (canTakeFocus) focusFirstField(formRef.current);
  }, [canTakeFocus]);

  const save = async (values: TOutput) => {
    try {
      await onSubmit(values);
    } catch (error) {
      applyServerErrors({ error, setError, getValues, fields });
      return;
    }
    isSavedRef.current = true;
    onSaved();
  };

  const handleFormSubmit = (event: SyntheticEvent) => {
    // O portal tira o dialog do formulário de fora no HTML, mas o evento do React sobe pela árvore
    // de componentes: sem isto, salvar aqui enviaria também o de fora.
    event.stopPropagation();
    // Durante a animação de saída, o formulário ainda aceita Enter, e o envio já acabou.
    if (isSavedRef.current) {
      event.preventDefault();
      return;
    }
    return handleSubmit(save)(event);
  };

  const generalErrors = toUncoveredErrors(errors, fields);

  return (
    <FormProvider {...form}>
      <form
        ref={formRef}
        noValidate
        onSubmit={handleFormSubmit}
        className="flex min-w-0 flex-col gap-4"
      >
        {children(control)}
        {generalErrors.length > 0 && <FieldError errors={generalErrors} />}
        {/* Sem o DialogFooter: em estilos como o radix-nova, ele tem margem negativa e fundo, que só servem
        direto no dialog, e aqui a área rola. */}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
          <FormSubmitButton control={control} pendingLabel="Salvando...">
            {submitLabel}
          </FormSubmitButton>
        </div>
      </form>
    </FormProvider>
  );
}
