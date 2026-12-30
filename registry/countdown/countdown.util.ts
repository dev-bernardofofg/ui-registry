import { toTimestamp } from "@/lib/date-br";

import {
  ANNOUNCEMENTS,
  DAY_SECONDS,
  HOUR_SECONDS,
  MINUTE_SECONDS,
  PART_DIGITS,
  SECOND_MS,
  UNKNOWN_TEXT,
} from "./countdown.constant";
import type {
  ICountdownStore,
  ICountdownStoreInput,
  IServerClock,
  ServerClockInput,
} from "./countdown.interface";

// ui-registry: countdown v0.6.1
const pad = (value: number) => String(value).padStart(PART_DIGITS, "0");

function toSeconds(remainingMs: number | null) {
  if (remainingMs === null) return null;
  return Math.max(Math.ceil(remainingMs / SECOND_MS), 0);
}

export function formatRemaining(seconds: number | null) {
  if (seconds === null) return UNKNOWN_TEXT;
  const days = Math.floor(seconds / DAY_SECONDS);
  const hours = Math.floor((seconds % DAY_SECONDS) / HOUR_SECONDS);
  const minutes = Math.floor((seconds % HOUR_SECONDS) / MINUTE_SECONDS);
  const clock = `${pad(minutes)}:${pad(seconds % MINUTE_SECONDS)}`;
  if (days > 0) return `${days}d ${pad(hours)}:${clock}`;
  if (hours > 0) return `${pad(hours)}:${clock}`;
  return clock;
}

export function toAnnouncement(seconds: number | null) {
  if (!seconds) return "";
  return ANNOUNCEMENTS.find(({ maxSeconds }) => seconds < maxSeconds)?.text;
}

// Fica fora da contagem: prazo novo com a mesma resposta do servidor não acerta o relógio de novo.
export function createServerClock({
  serverNow,
  receivedAt,
}: ServerClockInput): IServerClock {
  if (!serverNow) return { readNow: () => Date.now(), serverTime: null };

  const serverTime = toTimestamp(serverNow);
  let now: number | null = null;
  let lastDate = 0;
  let lastTick = 0;

  // Conta pelo performance.now(), que não muda quando alguém acerta o relógio da máquina.
  const readNow = () => {
    const date = Date.now();
    const tick = performance.now();
    if (now === null) {
      now = serverTime + (date - (receivedAt || date));
    } else {
      let elapsed = tick - lastTick;
      // Com a máquina suspensa, ele pode parar. Só o relógio sabe quanto tempo passou.
      if (date - lastDate > elapsed + SECOND_MS) elapsed = date - lastDate;
      now += elapsed;
    }
    lastDate = date;
    lastTick = tick;
    return now;
  };

  return { readNow, serverTime };
}

// Sempre a diferença entre o prazo e a hora. Descontar 1 por passo atrasa em aba escondida.
export function createCountdownStore({
  expiresAt,
  clock,
}: ICountdownStoreInput): ICountdownStore {
  let deadline: number | null = null;
  if (expiresAt) deadline = toTimestamp(expiresAt);

  const readRemainingMs = () => {
    // Lê a hora mesmo sem prazo: a diferença para o servidor vale desde que ele respondeu.
    const now = clock.readNow();
    if (deadline === null) return null;
    return deadline - now;
  };

  return {
    readRemaining: () => toSeconds(readRemainingMs()),
    // O primeiro HTML não pode depender do relógio: sem serverNow, ainda não há o que mostrar.
    readInitial: () => {
      if (deadline === null || clock.serverTime === null) return null;
      return toSeconds(deadline - clock.serverTime);
    },
    subscribe: (notify) => {
      let timer: ReturnType<typeof setTimeout> | undefined;
      const tick = () => {
        clearTimeout(timer);
        // Antes do aviso: se o prazo vencesse entre os dois, a tela pararia em 00:01.
        const remainingMs = readRemainingMs();
        notify();
        if (remainingMs === null || remainingMs <= 0) return;
        // Acorda na virada do segundo, e não 1000 ms depois: assim nenhum número é pulado.
        timer = setTimeout(tick, remainingMs % SECOND_MS || SECOND_MS);
      };
      tick();
      // Em segundo plano o navegador segura o timer. Ao voltar, a conta é refeita na hora.
      document.addEventListener("visibilitychange", tick);
      window.addEventListener("pageshow", tick);
      return () => {
        clearTimeout(timer);
        document.removeEventListener("visibilitychange", tick);
        window.removeEventListener("pageshow", tick);
      };
    },
  };
}
