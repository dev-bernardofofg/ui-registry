"use client";

// ui-registry: pix-payment v0.6.1
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";

import {
  CHARGE_STATUSES,
  MAX_CONSECUTIVE_ERRORS,
  QUERY_KEY,
  STATUS_ERROR,
} from "./pix-payment.constant";
import type {
  IPixCheck,
  IPixDeadline,
  IPixStatus,
  IPixStatusInput,
} from "./pix-payment.interface";
import {
  hasFailed,
  toConfirmationMs,
  toInterval,
  toPixView,
} from "./pix-payment.util";

// A consulta só para quando a API diz pago: o banco pode confirmar minutos depois do prazo, ou da queda da API.
export function usePixStatus({
  charge,
  checkStatus,
  interval,
}: IPixStatusInput): IPixStatus {
  const { id, expiresAt } = charge;
  const chargeKey = `${id} ${expiresAt}`;
  // Guardam de qual cobrança falam: com outra em charge, já não valem.
  const [deadline, setDeadline] = useState<IPixDeadline | null>(null);
  const [closedKey, setClosedKey] = useState("");
  const hasDeadlinePassed = deadline?.chargeKey === chargeKey;
  const isWindowClosed = closedKey === chargeKey;

  const client = useQueryClient();
  const queryKey = [QUERY_KEY, id, expiresAt];
  const { data, dataUpdatedAt, errorUpdatedAt, refetch } = useQuery({
    queryKey,
    queryFn: async ({ signal }): Promise<IPixCheck> => {
      const status = await checkStatus(id, signal);
      // "PAGO" sem conversão contaria como pendente, e um pagamento terminaria em expirado.
      if (!CHARGE_STATUSES.includes(status)) {
        console.error(STATUS_ERROR, status);
        throw new Error(STATUS_ERROR);
      }
      return { status, isAfterWindow: isWindowClosed };
    },
    enabled: ({ state }) => state.data?.status !== "paid",
    // Uma falha sozinha não vira aviso. Depois do aviso, uma tentativa por vez.
    retry: (failureCount) =>
      failureCount < MAX_CONSECUTIVE_ERRORS - 1 &&
      !hasFailed(client.getQueryState(queryKey)),
    retryDelay: interval,
    refetchInterval: ({ state }) =>
      toInterval({ state, isWindowClosed, interval }),
    refetchIntervalInBackground: false,
    // Quem saiu para pagar no aplicativo do banco volta e vê o resultado na hora.
    refetchOnWindowFocus: "always",
    refetchOnReconnect: "always",
  });

  useEffect(() => {
    if (!deadline) return;
    const timer = setTimeout(
      () => setClosedKey(deadline.chargeKey),
      deadline.confirmationMs,
    );
    return () => clearTimeout(timer);
  }, [deadline]);

  const view = toPixView({
    check: data,
    hasFailed: hasFailed({ dataUpdatedAt, errorUpdatedAt }),
    hasDeadlinePassed,
  });

  const handleExpire = () =>
    setDeadline({
      chargeKey,
      confirmationMs: toConfirmationMs(charge, Date.now()),
    });

  const recheck = useCallback(async () => {
    await refetch({ cancelRefetch: false });
  }, [refetch]);

  return { view, chargeKey, hasDeadlinePassed, handleExpire, recheck };
}
