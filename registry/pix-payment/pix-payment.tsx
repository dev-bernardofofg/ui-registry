"use client";

// ui-registry: pix-payment v0.6.1
import { cn } from "cn";
import {
  type FocusEvent,
  type MouseEvent,
  useEffect,
  useRef,
  useState,
} from "react";

import { CopyButton } from "@/components/copy-button/copy-button";
import { Countdown } from "@/components/countdown/countdown";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { formatCurrency } from "@/lib/format-br";

import {
  DEADLINE_ERROR,
  PIX_INTERVAL_MS,
  PIX_LABEL,
  RENEW_LOCK_MS,
  VIEW_CONTENT,
  VIEW_HINTS,
} from "./pix-payment.constant";
import type { IPixPaymentProps } from "./pix-payment.interface";
import { toReadableInstant } from "./pix-payment.util";
import { PixQrCode } from "./pix-qr-code";
import { usePixStatus } from "./use-pix-status";

export function PixPayment({
  charge,
  checkStatus,
  onRenew,
  isRenewing = false,
  onPaid,
  interval = PIX_INTERVAL_MS,
  className,
}: IPixPaymentProps) {
  const { code, amount, expiresAt, serverNow, receivedAt } = charge;
  const sectionRef = useRef<HTMLElement>(null);
  const hasFocusRef = useRef(false);
  const [isRechecking, setIsRechecking] = useState(false);
  const { view, chargeKey, hasDeadlinePassed, handleExpire, recheck } =
    usePixStatus({ charge, checkStatus, interval });
  const deadline = toReadableInstant(expiresAt);
  const { title, Icon } = VIEW_CONTENT[view];
  const canPay = view === "waiting" || (view === "error" && !hasDeadlinePassed);

  const onPaidRef = useRef(onPaid);
  useEffect(() => {
    onPaidRef.current = onPaid;
  });

  const paidKeyRef = useRef("");
  useEffect(() => {
    if (view !== "paid" || paidKeyRef.current === chargeKey) return;
    paidKeyRef.current = chargeKey;
    // Fora do efeito: erro do projeto aqui derrubaria a tela de pagamento confirmado.
    queueMicrotask(() => onPaidRef.current?.());
  }, [view, chargeKey]);

  // O botão com foco some quando o estado muda, e o foco iria para o body.
  useEffect(() => {
    if (!hasFocusRef.current || document.activeElement !== document.body) {
      return;
    }
    sectionRef.current?.focus({ preventScroll: true });
  }, [view, chargeKey]);

  const handleBlur = ({ currentTarget, relatedTarget }: FocusEvent) => {
    hasFocusRef.current = currentTarget.contains(relatedTarget);
  };

  useEffect(() => {
    if (!deadline) console.error(DEADLINE_ERROR, expiresAt);
  }, [deadline, expiresAt]);

  const handleRecheck = async () => {
    if (isRechecking) return;
    setIsRechecking(true);
    await recheck();
    setIsRechecking(false);
  };

  // O isRenewing de uma mutation chega um instante depois do clique, e o segundo clique criaria outra
  // cobrança. A trava é por tempo: se a renovação nem começar, o botão não fica preso.
  const renewLockEndRef = useRef(0);
  useEffect(() => {
    if (!isRenewing) renewLockEndRef.current = 0;
  }, [isRenewing]);

  const handleRenew = ({ timeStamp }: MouseEvent) => {
    if (isRenewing || timeStamp < renewLockEndRef.current) return;
    renewLockEndRef.current = timeStamp + RENEW_LOCK_MS;
    onRenew();
  };

  return (
    <section
      ref={sectionRef}
      aria-label={PIX_LABEL}
      tabIndex={-1}
      onFocus={() => {
        hasFocusRef.current = true;
      }}
      onBlur={handleBlur}
      className={cn("flex min-w-0 flex-col gap-4 outline-none", className)}
    >
      <p className="text-2xl font-semibold tabular-nums">
        {formatCurrency(amount)}
      </p>
      {/* Sempre na tela: região criada junto com o texto não é anunciada. */}
      <p role="status" className="flex items-center gap-2 text-sm font-medium">
        <Icon aria-hidden className="size-4 shrink-0" />
        {title}
      </p>
      {VIEW_HINTS[view] && (
        <p className="text-sm text-muted-foreground">{VIEW_HINTS[view]}</p>
      )}
      {(view === "error" || view === "expired") && (
        <div className="flex flex-wrap gap-2">
          {/* disabled tiraria o foco do botão. */}
          <Button
            type="button"
            variant="outline"
            className="aria-disabled:opacity-50"
            aria-disabled={isRechecking}
            onClick={handleRecheck}
          >
            {isRechecking && <Spinner role="presentation" aria-hidden />}
            Verificar de novo
          </Button>
          {view === "expired" && (
            <Button
              type="button"
              className="aria-disabled:opacity-50"
              aria-disabled={isRenewing}
              onClick={handleRenew}
            >
              {isRenewing && <Spinner role="presentation" aria-hidden />}
              Gerar outro código
            </Button>
          )}
        </div>
      )}
      {canPay && deadline && (
        <p className="text-sm text-muted-foreground">
          Expira em{" "}
          <Countdown
            expiresAt={deadline}
            serverNow={toReadableInstant(serverNow)}
            receivedAt={receivedAt}
            onExpire={handleExpire}
            className="font-medium text-foreground"
          />
        </p>
      )}
      {canPay && !code && (
        <p className="text-sm text-muted-foreground">
          O código do Pix não chegou. Recarregue a página para tentar de novo.
        </p>
      )}
      {canPay && code && (
        <>
          <PixQrCode code={code} />
          <div className="flex flex-col items-start gap-2">
            <Input
              readOnly
              aria-label="Pix copia e cola"
              value={code}
              onFocus={(event) => event.currentTarget.select()}
              className="font-mono text-xs"
            />
            <CopyButton value={code} label="Copiar código" />
          </div>
        </>
      )}
    </section>
  );
}
