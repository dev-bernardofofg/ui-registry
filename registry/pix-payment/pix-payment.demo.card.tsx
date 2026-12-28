import { useMutation } from "@tanstack/react-query";
import { useState } from "react";

import { PixPayment } from "@/components/pix-payment/pix-payment";
import { Button } from "@/components/ui/button";
import { DemoOutput } from "@/demos/demo-output";
import { DemoState } from "@/demos/demo-state";

import { DEMO_INTERVAL_MS } from "./pix-payment.demo.constant";
import type { IPixCardProps } from "./pix-payment.demo.interface";
import { createFakePixApi, createFirstCharge } from "./pix-payment.demo.util";

export function PixCard({ scenario }: IPixCardProps) {
  const { title, isOpen = false } = scenario;
  const [api] = useState(() => createFakePixApi(scenario));
  const [charge, setCharge] = useState(() =>
    isOpen ? createFirstCharge(scenario) : null,
  );
  const [paidCount, setPaidCount] = useState(0);

  const [renewCount, setRenewCount] = useState(0);
  const renewCharge = useMutation({
    mutationFn: () => {
      setRenewCount((count) => count + 1);
      return api.renew();
    },
    onSuccess: setCharge,
  });

  return (
    <DemoState title={title}>
      {charge ? (
        <PixPayment
          charge={charge}
          checkStatus={api.checkStatus}
          onRenew={() => renewCharge.mutate()}
          isRenewing={renewCharge.isPending}
          onPaid={() => setPaidCount((count) => count + 1)}
          interval={DEMO_INTERVAL_MS}
        />
      ) : (
        <Button
          type="button"
          onClick={() => setCharge(createFirstCharge(scenario))}
        >
          Pagar com Pix
        </Button>
      )}
      {renewCharge.isError && (
        <p role="alert" className="text-sm text-destructive">
          Não foi possível gerar outro código.
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="ghost" onClick={api.pay}>
          Simular pagamento
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => api.setFailing(true)}
        >
          Derrubar API
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => api.setFailing(false)}
        >
          Religar API
        </Button>
      </div>
      <DemoOutput label={`onPaid: ${title}`} value={paidCount} />
      <DemoOutput label={`onRenew: ${title}`} value={renewCount} />
    </DemoState>
  );
}
