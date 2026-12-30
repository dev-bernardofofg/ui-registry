import type { IAnnouncement } from "./countdown.interface";

// ui-registry: countdown v0.6.1
export const SECOND_MS = 1000;
export const MINUTE_SECONDS = 60;
export const HOUR_SECONDS = 3600;
export const DAY_SECONDS = 86_400;
export const PART_DIGITS = 2;
export const UNKNOWN_TEXT = "--:--";

// Do menor para o maior. O texto só muda ao passar por um destes: o leitor de tela não fala a cada segundo.
export const ANNOUNCEMENTS: IAnnouncement[] = [
  { maxSeconds: 10, text: "Faltam menos de 10 segundos" },
  { maxSeconds: 60, text: "Falta menos de 1 minuto" },
  { maxSeconds: 300, text: "Faltam menos de 5 minutos" },
];
