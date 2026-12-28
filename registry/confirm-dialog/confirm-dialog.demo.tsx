import { useRef, useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog/confirm-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { fakeRequest } from "@/demos/demo-api.util";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";
import { confirm } from "@/lib/confirm";
import type { IConfirmOptions } from "@/lib/confirm.interface";

import {
  ACTION_DELAY_MS,
  ARCHIVE_OPTIONS,
  DELETE_OPTIONS,
  LIST_DELAY_MS,
  PUBLISH_OPTIONS,
} from "./confirm-dialog.demo.constant";

export function Demo() {
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [callCount, setCallCount] = useState(0);
  const [hasRow, setHasRow] = useState(true);
  const shouldFailRef = useRef(true);
  const titleRef = useRef<HTMLParagraphElement>(null);

  const ask = async (options: IConfirmOptions) => {
    const isConfirmed = await confirm(options);
    setAnswers((current) => [...current, isConfirmed]);
    return isConfirmed;
  };

  const deleteOrder = () => {
    setCallCount((count) => count + 1);
    return fakeRequest({ data: null, delayMs: ACTION_DELAY_MS });
  };

  const failOnce = () => {
    const error = shouldFailRef.current ? new Error("ECONNRESET") : undefined;
    shouldFailRef.current = !shouldFailRef.current;
    return fakeRequest({ data: null, delayMs: ACTION_DELAY_MS, error });
  };

  // O erro de rede não tem `response`: ler a mensagem dele lança outro erro.
  const failReadingMessage = () => {
    const error = new Error("ECONNRESET");
    return ask({
      ...DELETE_OPTIONS,
      action: () => fakeRequest({ data: null, delayMs: 0, error }),
      getErrorMessage: (cause) => Object(cause).response.data.message,
    });
  };

  const deleteRow = async () => {
    if (!(await ask({ ...DELETE_OPTIONS, action: deleteOrder }))) return;
    requestAnimationFrame(() => titleRef.current?.focus());
    await fakeRequest({ data: null, delayMs: LIST_DELAY_MS });
    setHasRow(false);
  };

  const askTwice = async () => {
    const isConfirmed = await ask(DELETE_OPTIONS);
    if (isConfirmed) await ask(ARCHIVE_OPTIONS);
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Interativo">
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={() => ask(PUBLISH_OPTIONS)}>
            Simples
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => ask({ ...DELETE_OPTIONS, action: deleteOrder })}
          >
            Com ação
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => ask({ ...DELETE_OPTIONS, action: failOnce })}
          >
            Ação que falha uma vez
          </Button>
          <Button type="button" variant="outline" onClick={failReadingMessage}>
            Mensagem que falha
          </Button>
          <Button type="button" variant="outline" onClick={askTwice}>
            Duas seguidas
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="outline">
                Ações do pedido
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem
                variant="destructive"
                onSelect={() => ask(DELETE_OPTIONS)}
              >
                Excluir
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </DemoState>
      <DemoState title="Respostas">
        <DemoOutput value={answers} />
        <DemoOutput label="Vezes que a ação rodou" value={callCount} />
      </DemoState>
      <DemoState title="A linha some depois que o dialog fecha">
        <p ref={titleRef} tabIndex={-1} className="text-sm font-medium">
          Pedidos da semana
        </p>
        {hasRow && (
          <Button
            type="button"
            variant="outline"
            className="self-start"
            onClick={deleteRow}
          >
            Excluir a linha PED-1048
          </Button>
        )}
      </DemoState>
      <ConfirmDialog />
    </div>
  );
}
