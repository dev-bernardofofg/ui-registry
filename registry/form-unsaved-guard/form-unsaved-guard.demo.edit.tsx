import { Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";

import { FormTextField } from "@/components/form/form-text-field";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { fakeRequest } from "@/demos/demo-api.util";
import { useUnsavedGuard } from "@/hooks/use-unsaved-guard";
import { confirm } from "@/lib/confirm";

import {
  CONTACT_DEFAULTS,
  EDIT_PATH,
  LIST_PATH,
  REMOVE_OPTIONS,
  SAVE_ERROR,
} from "./form-unsaved-guard.demo.constant";
import type { IContactForm } from "./form-unsaved-guard.demo.interface";

export function ContactEdit() {
  const navigate = useNavigate();
  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({ defaultValues: CONTACT_DEFAULTS });
  useUnsavedGuard(control);

  // Com mutateAsync: o navigate roda dentro do handleSubmit.
  const saveAndLeave = async (values: IContactForm) => {
    await fakeRequest({ data: values });
    reset(values);
    void navigate({ to: LIST_PATH });
  };

  // Com ignoreBlocker: o reset() antes não faz falta.
  const saveAndSkipGuard = async (values: IContactForm) => {
    await fakeRequest({ data: values });
    void navigate({ to: LIST_PATH, ignoreBlocker: true });
  };

  // Excluir não salva: o formulário sai da tela ainda alterado.
  const askToRemove = () =>
    confirm({
      ...REMOVE_OPTIONS,
      action: async () => {
        await fakeRequest({ data: undefined });
        void navigate({ to: LIST_PATH, ignoreBlocker: true });
      },
    });

  // Com mutate: o onSuccess roda depois de o handleSubmit acabar.
  const mutateAndLeave = (values: IContactForm) => {
    void fakeRequest({ data: values }).then(() => {
      reset(values);
      void navigate({ to: LIST_PATH });
    });
  };

  const saveWithError = async (values: IContactForm) => {
    try {
      await fakeRequest({ data: values, error: SAVE_ERROR });
    } catch {
      setError("root", { message: "Não foi possível salvar" });
    }
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit(saveAndLeave)}
      className="flex min-w-0 flex-col gap-4"
    >
      <FormTextField control={control} name="name" label="Nome" />
      {errors.root && <FieldError errors={[errors.root]} />}
      <div className="flex flex-wrap gap-2">
        <Button type="submit">Salvar</Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => handleSubmit(mutateAndLeave)()}
        >
          Salvar com mutate
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => handleSubmit(saveWithError)()}
        >
          Salvar com erro
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => handleSubmit(saveAndSkipGuard)()}
        >
          Salvar e sair sem perguntar
        </Button>
        <Button type="button" variant="outline" onClick={askToRemove}>
          Excluir contato
        </Button>
      </div>
      <nav className="flex flex-wrap gap-4 text-sm underline underline-offset-4">
        <Link to={LIST_PATH}>Voltar para a lista</Link>
        <Link to={EDIT_PATH} search={{ aba: "historico" }}>
          Aba Histórico
        </Link>
      </nav>
    </form>
  );
}
