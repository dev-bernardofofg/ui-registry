export const STATUS_VALUES = ["paid", "sent"] as const;

export const STATUS_OPTIONS = [
  { value: "paid", label: "Pago" },
  { value: "sent", label: "Enviado" },
] as const;

export const INITIAL_URL =
  "?q=ana&page=abc&status=paid&status=xyz&late=false&from=2026-02-31&utm_source=email";

export const PAGE_URL_TITLE =
  "useUrlState: a lista muda o endereço desta página";
