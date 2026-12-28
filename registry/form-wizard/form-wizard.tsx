"use client";

// ui-registry: form-wizard v0.5.0
import { zodResolver } from "@hookform/resolvers/zod";
import { type SyntheticEvent, useEffect, useId, useRef, useState } from "react";
import {
  type FieldPath,
  type FieldValues,
  FormProvider,
  get,
  useForm,
} from "react-hook-form";

import { toUncoveredErrors } from "@/components/form/form-error-summary.util";
import { FormSubmitButton } from "@/components/form/form-submit-button";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { applyServerErrors } from "@/lib/form-server-errors";

import type { IFieldChange, IFormWizardProps } from "./form-wizard.interface";
import { findFirstError, toTriggerNames } from "./form-wizard.util";

export function FormWizard<TInput extends FieldValues, TOutput>({
  schema,
  defaultValues,
  steps,
  onSubmit,
  submitLabel = "Enviar",
  guard,
}: IFormWizardProps<TInput, TOutput>) {
  // Há versão do React Hook Form que muda `errors` sem trocar o objeto, e o React Compiler
  // guardaria a lista de erros antiga.
  "use no memo";

  const titleId = useId();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const shownStepRef = useRef(stepIndex);
  const isSavedRef = useRef(false);
  const [isChecking, setIsChecking] = useState(false);
  const errorToFocusRef = useRef<FieldPath<TInput>>(undefined);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues,
    // O React Hook Form pararia no campo de uma etapa que já saiu da tela.
    shouldFocusError: false,
  });
  const {
    control,
    trigger,
    clearErrors,
    setError,
    setFocus,
    getValues,
    subscribe,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  // Antes do primeiro envio, o React Hook Form não valida ao editar, e o erro da etapa ficaria no
  // campo já corrigido. Depois do envio, ele cuida disso.
  useEffect(
    () =>
      subscribe({
        formState: { values: true },
        callback: ({ name = "", type }: IFieldChange) => {
          const { _formState, _names } = control;
          // Adicionar e remover linha não têm type.
          if (type !== "change" && !_names.array.has(name)) return;
          if (_formState.isSubmitting) return;
          isSavedRef.current = false;
          if (_formState.isSubmitted) return;
          if (get(_formState.errors, name)) {
            clearErrors(name as FieldPath<TInput>);
          }
        },
      }),
    [subscribe, clearErrors, control],
  );

  useEffect(() => {
    if (shownStepRef.current === stepIndex) return;
    shownStepRef.current = stepIndex;
    const name = errorToFocusRef.current;
    errorToFocusRef.current = undefined;
    if (name) setFocus(name);
    else titleRef.current?.focus();
  }, [stepIndex, setFocus]);

  const step = steps[stepIndex];
  if (!step) return null;
  const isLastStep = stepIndex === steps.length - 1;
  const allFields = steps.flatMap(({ fields }) => fields);
  const generalErrors = toUncoveredErrors(errors, allFields);

  const showFirstError = () => {
    const names = steps.map(({ fields }) =>
      findFirstError(control._formState.errors, fields),
    );
    const errorStep = names.findIndex(Boolean);
    const name = names[errorStep];
    if (!name) return;
    if (errorStep === stepIndex) {
      setFocus(name);
      return;
    }
    // O campo ainda não está na tela: o foco espera a etapa aparecer.
    errorToFocusRef.current = name;
    setStepIndex(errorStep);
  };

  const goNext = async () => {
    // Só aparece com schema que consulta a API: sem espera, o navegador não chega a pintar.
    setIsChecking(true);
    let isValid: boolean;
    try {
      isValid = await trigger(toTriggerNames<TInput>(step.fields));
    } finally {
      setIsChecking(false);
    }
    if (isValid) {
      // Dois Enter seguidos pulariam uma etapa, e Voltar durante a validação também.
      setStepIndex((shown) => (shown === stepIndex ? stepIndex + 1 : shown));
      return;
    }
    const name = findFirstError(control._formState.errors, step.fields);
    if (name) setFocus(name);
  };

  const save = async (values: TOutput) => {
    try {
      await onSubmit(values);
    } catch (error) {
      applyServerErrors({ error, setError, getValues, fields: allFields });
      showFirstError();
      return;
    }
    isSavedRef.current = true;
  };

  const handleFormSubmit = (event: SyntheticEvent) => {
    event.preventDefault();
    // Em dialog dentro de outro formulário, o evento do React chegaria ao de fora.
    event.stopPropagation();
    if (!isLastStep) return goNext();
    // Entre o fim do envio e a troca de tela, outro Enter criaria um segundo registro.
    if (isSavedRef.current) return;
    return handleSubmit(save, showFirstError)(event);
  };

  return (
    <FormProvider {...form}>
      {guard?.(control)}
      <form
        noValidate
        onSubmit={handleFormSubmit}
        className="flex min-w-0 flex-col gap-6"
      >
        <div
          // Sem a key, o React reaproveitaria o campo da etapa anterior que está na mesma posição.
          key={step.title}
          role="group"
          aria-labelledby={titleId}
          className="flex min-w-0 flex-col gap-4"
        >
          <h2
            ref={titleRef}
            id={titleId}
            tabIndex={-1}
            className="rounded-sm text-lg font-semibold outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <span className="block text-sm font-normal text-muted-foreground">
              Etapa {stepIndex + 1} de {steps.length}
            </span>{" "}
            {step.title}
          </h2>
          {step.content(control)}
        </div>
        {generalErrors.length > 0 && <FieldError errors={generalErrors} />}
        <div className="flex flex-wrap justify-between gap-2">
          {stepIndex > 0 && (
            <Button
              type="button"
              variant="outline"
              aria-disabled={isSubmitting}
              className="aria-disabled:opacity-50"
              onClick={() => {
                if (!isSubmitting) setStepIndex(stepIndex - 1);
              }}
            >
              Voltar
            </Button>
          )}
          <FormSubmitButton
            control={control}
            isPending={isChecking}
            pendingLabel={isChecking ? "Verificando..." : undefined}
            className="ml-auto"
          >
            {isLastStep ? submitLabel : "Continuar"}
          </FormSubmitButton>
        </div>
      </form>
    </FormProvider>
  );
}
