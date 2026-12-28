import { fakeRequest } from "@/demos/demo-api.util";

const CHECK_DELAY_MS = 300;

// Consulta à API no meio da validação.
export const checkName = (name: string) =>
  fakeRequest({ data: name !== "Repetido", delayMs: CHECK_DELAY_MS });
