"use client";

// ui-registry: form-query-sync v0.6.1
import { useEffect, useRef } from "react";
import {
  type FieldPath,
  type FieldPathValue,
  type FieldValues,
  useFormState,
  type UseFormReturn,
} from "react-hook-form";

import { KEEP_OPTIONS } from "./use-form-query-sync.constant";
import { isSameValue, mergeServerValue } from "./use-form-query-sync.util";

export function useFormQuerySync<
  TFieldValues extends FieldValues,
  TContext,
  TTransformedValues,
>(
  form: UseFormReturn<TFieldValues, TContext, TTransformedValues>,
  serverValues: TFieldValues | undefined,
) {
  const { control, getValues, reset, setValue } = form;
  const { isSubmitting } = useFormState({ control });
  const appliedRef = useRef<TFieldValues>(undefined);
  const defaultsBeforeSubmitRef = useRef<unknown>(undefined);

  // Sem lista de dependências: quem monta serverValues no render cria um objeto novo a cada vez, e
  // a comparação por conteúdo é que decide.
  useEffect(() => {
    // Depois de salvar e chamar reset(), o dado da consulta ainda é o antigo: sem lembrar que ele já
    // foi usado, o antigo voltaria para a tela.
    if (!serverValues || isSameValue(appliedRef.current, serverValues)) return;
    const initial = control._defaultValues;
    // reset() no meio do envio mexe no isSubmitting: o que chegou espera ele acabar.
    if (isSubmitting) {
      defaultsBeforeSubmitRef.current = initial;
      return;
    }
    const defaultsBeforeSubmit = defaultsBeforeSubmitRef.current;
    defaultsBeforeSubmitRef.current = undefined;
    appliedRef.current = serverValues;
    // Chegou durante o envio, e a tela já mostra o que foi salvo: este dado é de antes.
    if (defaultsBeforeSubmit && defaultsBeforeSubmit !== initial) return;

    const defaults = { ...initial, ...serverValues };
    if (isSameValue(defaults, initial)) return;

    const names = Object.keys(serverValues) as FieldPath<TFieldValues>[];
    const changes = names
      .map((name) => {
        const current: unknown = getValues(name);
        const server: unknown = serverValues[name];
        const next = mergeServerValue({
          current,
          initial: initial[name],
          server,
        });
        return { name, next, isChanged: !isSameValue(next, current) };
      })
      .filter(({ isChanged }) => isChanged);

    const listNames = [...control._names.array];
    reset(defaults, KEEP_OPTIONS);
    // Há versão do React Hook Form em que este reset() esquece as listas, e setValue não as redesenha.
    listNames.forEach((name) => control._names.array.add(name));
    changes.forEach(({ name, next }) => {
      setValue(
        name,
        next as FieldPathValue<TFieldValues, FieldPath<TFieldValues>>,
        {
          shouldDirty: true,
          // Sem isto, "Informe o telefone" ficaria no campo que o servidor preencheu.
          shouldValidate: control._formState.isSubmitted,
        },
      );
    });
    // Na mesma versão, ele diz que nada foi alterado, mesmo com texto digitado.
    control._subjects.state.next({ isDirty: control._getDirty() });
  });
}
