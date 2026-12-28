import { useMutation, useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { fakeRequest } from "@/demos/demo-api.util";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";

import { CLIENTS_KEY, DEMO_DELAY_MS } from "./mutation-toast.demo.constant";

const succeed = () => fakeRequest({ data: null, delayMs: DEMO_DELAY_MS });
const fail = () =>
  fakeRequest({
    data: null,
    delayMs: DEMO_DELAY_MS,
    error: new Error("Request failed with status code 500"),
  });

export function MutationCards() {
  const [fieldError, setFieldError] = useState("");
  const [ownErrors, setOwnErrors] = useState(0);
  const callsRef = useRef(0);

  const clients = useQuery({
    queryKey: CLIENTS_KEY,
    queryFn: () => {
      callsRef.current += 1;
      return fakeRequest({ data: callsRef.current, delayMs: DEMO_DELAY_MS });
    },
  });
  const save = useMutation({
    mutationFn: succeed,
    meta: { successMessage: "Cliente salvo", invalidates: [CLIENTS_KEY] },
  });
  const saveWithError = useMutation({
    mutationFn: fail,
    onError: () => setOwnErrors((count) => count + 1),
    meta: { errorMessage: "Não foi possível salvar o cliente" },
  });
  const saveInForm = useMutation({
    mutationFn: fail,
    onError: () => setFieldError("E-mail em uso"),
    meta: { errorMessage: false },
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Sucesso: avisa e atualiza a lista">
        <Button
          type="button"
          aria-disabled={save.isPending}
          onClick={() => !save.isPending && save.mutate()}
        >
          Salvar cliente
        </Button>
        <DemoOutput label="Buscas da lista" value={clients.data} />
      </DemoState>
      <DemoState title="Erro, com onError na mutation: um aviso só">
        <Button
          type="button"
          variant="outline"
          onClick={() => saveWithError.mutate()}
        >
          Salvar com erro
        </Button>
        <DemoOutput label="onError da mutation" value={ownErrors} />
      </DemoState>
      <DemoState title="Erro mostrado na tela: errorMessage: false">
        <Button
          type="button"
          variant="outline"
          onClick={() => saveInForm.mutate()}
        >
          Salvar no formulário
        </Button>
        <p role="alert" className="text-sm text-destructive">
          {fieldError}
        </p>
      </DemoState>
    </div>
  );
}
