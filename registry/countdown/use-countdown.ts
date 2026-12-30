"use client";

// ui-registry: countdown v0.6.1
import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";

import type { ICountdown, ICountdownInput } from "./countdown.interface";
import { createCountdownStore, createServerClock } from "./countdown.util";

export function useCountdown({
  expiresAt,
  serverNow,
  receivedAt,
  onExpire,
}: ICountdownInput): ICountdown {
  // Separados: prazo novo com o mesmo serverNow continua no relógio que já estava contando.
  const clock = useMemo(
    () => createServerClock({ serverNow, receivedAt }),
    [serverNow, receivedAt],
  );
  const store = useMemo(
    () => createCountdownStore({ expiresAt, clock }),
    [expiresAt, clock],
  );
  const remainingSeconds = useSyncExternalStore(
    store.subscribe,
    store.readRemaining,
    store.readInitial,
  );
  const isExpired = remainingSeconds === 0;
  const hasTimeLeft = remainingSeconds !== null && !isExpired;

  const onExpireRef = useRef(onExpire);
  useEffect(() => {
    onExpireRef.current = onExpire;
  });

  // Guarda o prazo já avisado: nova busca com o mesmo prazo vencido não avisa de novo.
  const notifiedRef = useRef<string | null>(null);
  useEffect(() => {
    // O servidor disse que ainda falta tempo: o próximo fim é outro.
    if (hasTimeLeft) notifiedRef.current = null;
    if (!isExpired || !expiresAt || notifiedRef.current === expiresAt) return;
    notifiedRef.current = expiresAt;
    onExpireRef.current?.();
  }, [hasTimeLeft, isExpired, expiresAt]);

  return useMemo(
    () => ({ remainingSeconds, isExpired }),
    [remainingSeconds, isExpired],
  );
}
