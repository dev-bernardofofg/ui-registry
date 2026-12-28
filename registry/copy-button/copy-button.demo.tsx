import { type KeyboardEvent, useState } from "react";

import { CopyButton } from "@/components/copy-button/copy-button";
import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";

import { DEMO_ORDERS, TRACKING_CODE } from "./copy-button.demo.constant";

export function Demo() {
  const [openedCodes, setOpenedCodes] = useState<string[]>([]);
  const [orderIndex, setOrderIndex] = useState(0);
  const [isMounted, setIsMounted] = useState(true);

  const currentCode = DEMO_ORDERS[orderIndex]?.code || "";

  const openRow = (code: string) => setOpenedCodes((codes) => [...codes, code]);
  const handleRowKeyDown = (event: KeyboardEvent, code: string) => {
    if (event.key === "Enter") openRow(code);
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <DemoState title="Com texto">
        <CopyButton value={TRACKING_CODE} label="Copiar código" />
      </DemoState>
      <DemoState title="Só ícone, com mensagem própria">
        <div className="flex items-center gap-2">
          <code className="text-sm">{TRACKING_CODE}</code>
          <CopyButton
            value={TRACKING_CODE}
            label="Copiar rastreio"
            copiedMessage="Rastreio copiado"
            errorMessage="Selecione o código e copie"
            variant="ghost"
            size="icon-sm"
          />
        </div>
      </DemoState>
      <DemoState title="Em linha clicável: copiar não abre a linha">
        <table className="w-full text-sm">
          <tbody>
            {DEMO_ORDERS.map(({ id, code }) => (
              <tr
                key={id}
                tabIndex={0}
                className="cursor-pointer border-b hover:bg-muted"
                onClick={() => openRow(code)}
                onKeyDown={(event) => handleRowKeyDown(event, code)}
              >
                <td className="p-2">{code}</td>
                <td className="p-2 text-right">
                  <CopyButton value={code} label={`Copiar ${code}`} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <DemoOutput label="Linhas abertas" value={openedCodes} />
      </DemoState>
      <DemoState title="Dentro de um cartão que é link">
        <a
          href="#cartao-aberto"
          className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-3 text-sm"
        >
          {TRACKING_CODE}
          <CopyButton value={TRACKING_CODE} label="Copiar do cartão" />
        </a>
      </DemoState>
      <DemoState title="Valor que muda depois de copiar">
        <p className="text-sm">{currentCode}</p>
        <CopyButton value={currentCode} label="Copiar atual" />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setOrderIndex(1)}
        >
          Próximo pedido
        </Button>
      </DemoState>
      <DemoState title="Desabilitado">
        <CopyButton value="" label="Copiar link" disabled />
      </DemoState>
      <DemoState title="Some da tela depois de copiar">
        {isMounted && <CopyButton value="temporário" label="Copiar aviso" />}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setIsMounted(false)}
        >
          Tirar da tela
        </Button>
      </DemoState>
    </div>
  );
}
