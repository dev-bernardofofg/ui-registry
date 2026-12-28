import type {
  IPollingCardProps,
  IPollingStats,
} from "./query-polling.demo.interface";

export const DEMO_DELAY_MS = 50;
export const SWITCH_INTERVAL_MS = 150;
export const SWITCH_TIMEOUT_MS = 800;
export const INITIAL_STATS: IPollingStats = {
  calls: 0,
  running: 0,
  mostAtOnce: 0,
};

// Curto só na demo. Em produção, segundos.
export const POLLING_CARDS: IPollingCardProps[] = [
  {
    id: "Até o estado final",
    answers: ["pending", "pending", "paid"],
    interval: 150,
    timeout: 5000,
  },
  {
    id: "Uma falha no meio não para",
    answers: ["pending", "erro", "erro", "pending", "refused"],
    interval: 150,
    timeout: 5000,
  },
  {
    id: "Três falhas seguidas param",
    answers: ["pending", "erro", "erro", "erro", "paid"],
    interval: 150,
    timeout: 5000,
  },
  {
    id: "Continua falhando",
    answers: ["pending", "erro"],
    interval: 150,
    timeout: 5000,
    delayMs: 100,
  },
  {
    id: "Tempo limite",
    answers: ["pending"],
    interval: 200,
    timeout: 900,
  },
  {
    id: "Resposta mais lenta que o intervalo",
    answers: ["pending", "pending", "paid"],
    interval: 100,
    timeout: 5000,
    delayMs: 450,
  },
  {
    id: "Pagou em outra aba",
    answers: ["pending", "paid"],
    interval: 400,
    timeout: 900,
  },
];
